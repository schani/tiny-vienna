// node scripts/check_sharpness.mjs [--priority] [dom|prunksaal|street|houses|vehicles|shops|statues|--heroes|hero name ...]
// --masonry runs every landmark and checks the actual materials emitted by
// block builders for a repeated joint pattern on individual modelled stones.
// No selector runs all groups. --priority lists the worst instance per design.
// SHARP_CROPS=views.json also records the exact house batches and sight lines.
// Screen px / texture pixel at the centre of the view, 1080 CSS px, DPR 2.
// Uses the walking camera and probes of walk.ts. Candidate views, not a
// visibility proof: the raster does not know railings, glass or every wall.
// SHARP_FIELDS=fields.tsv retains the area and aim point per 3 m cell.
// SHARP_EDGES=edges.tsv node scripts/check_sharpness.mjs street vehicles
import { contours } from './silhouette_edges.mjs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { plainLimit, projectReliefs } from '../src/geometry/reliefProjection.ts';
import { execFileSync } from 'node:child_process';
import { BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, BufferAttribute, Mesh, Group, Texture } from 'three';
import { appendFileSync, writeFileSync, existsSync, readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build, stop } from 'esbuild';
import { Vector3, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Triangle } from 'three';
import { groundFiles } from './relief.mjs';
import { landmarkWalks } from './walks.mjs';

// A high ratio on a colour mask says little about the final appearance.
// Preserve the raw ranking and produce a second inspection queue grouped
// by authored surface, so repeated street furniture cannot fill the page.
function priority(place, source) {
  if (place.includes('(stretched UV)')) return '6. collapsed mapping';
  if (/distance glyph source|leaves|^dom\/(ground|light)/.test(place)) return '7. other';
  if (/^shop\//.test(place)) return '7. aperture estimates';
  if (place.includes('filtered atlas only')) return '7. analytic near view';
  if (/^tram\//.test(place)) return '2. tram';
  if (place.includes('stock-trim')) return '3. shop trim';
  if (/facadeSheets/.test(source)) return '4. front';
  if (/roofSheets/.test(source)) return '5. roof';
  if (
    /^street\/|^dom\/|^prunksaal\/|^shop\/|^car\/|^statue\/|label|print|poster|letter|icon|slab|window|banner|sign|picture|plate/i.test(
      place,
    )
  )
    return '1. check text or picture';
  return '7. other';
}
function ranked(rows) {
  const distinct = new Map();
  for (const line of rows) {
    const [, , , place, source] = line.split('	');
    const kind = priority(place, source);
    const key = kind + '	' + place + '	' + source;
    if (!distinct.has(key)) distinct.set(key, kind + '	' + line);
  }
  return [...distinct.values()].sort((a, b) => Number(a[0]) - Number(b[0]));
}

const masonry = process.argv.includes('--masonry'), doubles = new Map();
let landmark = '', mapped = 0;
if (masonry) globalThis.inspectJoints = (material, stack) => {
  mapped++;
  const recipe = stack.match(/at (?:[A-Za-z]+\.)?(blocks|rustic|rustication|boss|bossed|bosses|quoin|quoins|voussoirs|ashlars|rusticated|fan)\d* \(/i);
  if (!recipe) return;
  const key = [landmark,recipe[1],material].join('\t');
  doubles.set(key,(doubles.get(key)??0)+1);
};

const root = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), 'sharp-'));
const read = (path) => readFileSync(path, 'utf8');
const json = (name) => JSON.parse(read('public/data/' + name + '.json'));
const want = (name) =>
  process.argv.slice(2).every((q) => q === '--priority') ||
  process.argv.slice(2).some((q) => name === q || (!['dom', 'prunksaal', 'street'].includes(q) && name.includes(q)));
const focal = 1080 / Math.tan((31 * Math.PI) / 180);
const seen = new Map(),
  sites = new Map();
let active;
const crops = new Map();
let presses = [],
  grid,
  ways,
  frame,
  sampled = 0,
  constant = 0;
const probe = new Vector3(),
  eye = new Vector3(),
  hit = new Vector3();
const tri = new Triangle(),
  a = tri.a,
  b = tri.b,
  c = tri.c,
  n = new Vector3(),
  mid = new Vector3();
const right = new Vector3(),
  up = new Vector3(),
  ab = new Vector3(),
  ac = new Vector3();
const shoulders = [-0.8, 0, 0.8].map((a) => [0.4 * Math.cos(a), 0.4 * Math.sin(a)]);

function free(x, z) {
  return ways ? ways.free(probe.set(x, eye.y, z), eye) : grid.canWalk(x, z);
}
// Search outward from the nearest point to eye height. Cache occupied
// cells and miss results too. Hall solids and their stairs use local axes.
function view(p) {
  const angle = Math.atan2(n.z, n.x);
  const key = [Math.round(p.x * 5), Math.round(p.z * 5), Math.round(angle * 8), p.y > 6 ? 1 : 0].join();
  if (sites.has(key)) {
    const at = sites.get(key);
    if (at && tri.closestPointToPoint(at, probe).distanceTo(at) >= 0.121) return at;
  }
  if (sites.has(key) && !sites.get(key)) return;
  let open = false;
  const dir = angle;
  for (let i = 0; i <= 80; i++) {
    const r = i <= 20 ? 0.122 + i * 0.1 : 2 + (i - 20) * 0.4;
    for (const offset of [0, 0.4, -0.4, 0.8, -0.8, 1.15, -1.15, 1.47, -1.47]) {
      const dx = Math.cos(dir + offset),
        dz = Math.sin(dir + offset);
      const x = p.x + dx * r,
        z = p.z + dz * r;
      eye.set(x, p.y, z);
      if (!free(x, z) || (!ways && !grid.clearOfPosts(x, z))) continue;
      if (shoulders.some(([u, v]) => !free(x - u * dx + v * dz, z - u * dz - v * dx))) continue;
      open = true;
      eye.y = (ways ? ways.floor(eye) : grid.height(x, z)) + 1.68;
      if (tri.closestPointToPoint(eye, probe).distanceTo(eye) < 0.121) continue;
      sites.set(key, eye.clone());
      return sites.get(key);
    }
  }
  if (!open) sites.set(key, null);
}
function record(name, source, dx, dy, ex, ey) {
  ab.subVectors(b, a);
  ac.subVectors(c, a);
  n.crossVectors(ab, ac);
  const area = n.length();
  if (area < 1e-7) return;
  const det = dx * ey - dy * ex;
  if (Math.abs(det) < 1e-5) {
    constant++;
    return;
  }
  // Singular values of d(world metres)/d(texels), including oblique UVs.
  right.copy(ab).multiplyScalar(ey).addScaledVector(ac, -dy);
  up.copy(ac).multiplyScalar(dx).addScaledVector(ab, -ex);
  const sum = right.lengthSq() + up.lengthSq(),
    prod = area * det;
  const metres = Math.sqrt(0.5 * (sum + Math.sqrt(Math.max(0, sum * sum - 4 * prod * prod)))) / Math.abs(det);
  n.divideScalar(area);
  sampled++;
  tri.getMidpoint(mid);
  eye.set(mid.x, ways && mid.y > 6 ? 10 : 1.88, mid.z);
  tri.closestPointToPoint(eye, hit);
  // A seam side or a single colour picked from a texture can have a
  // nearly collapsed UV dimension. Keep these separate from pictorial areas.
  if ((metres * metres * Math.abs(det)) / area > 30) name += ' (stretched UV)';
  const key = name + '\t' + source + '\t' + Math.floor(mid.x / 3) + ',' + Math.floor(mid.z / 3);
  const old = seen.get(key);
  // Accumulate real area before keeping the worst sample in a street cell.
  // Use the 1.5 m shot as a common scale when comparing different subjects.
  const surface = (old?.surface ?? 0) + area / 2;
  if (old) old.surface = surface;
  if (old && old.ratio >= (focal * metres) / 0.12) return;
  const at = view(hit);
  if (!at) return;
  tri.closestPointToPoint(at, hit);
  const distance = hit.distanceTo(at);
  // Foreshortening at the centre of this view. The singular value of the
  // projected Jacobian is bounded above by the on-surface value above.
  const ray = probe.subVectors(hit, at).divideScalar(distance);
  right.addScaledVector(ray, -right.dot(ray));
  up.addScaledVector(ray, -up.dot(ray));
  const trace = right.lengthSq() + up.lengthSq(),
    cross = prod * n.dot(ray);
  const projected = Math.sqrt(0.5 * (trace + Math.sqrt(Math.max(0, trace * trace - 4 * cross * cross)))) / Math.abs(det);
  const ratio = (focal * projected) / distance;
  if (old && old.ratio >= ratio) return;
  const q = at.clone();
  if (frame) {
    q.applyMatrix4(frame);
    hit.applyMatrix4(frame);
  }
  const az = (Math.atan2(q.x - hit.x, q.z - hit.z) * 180) / Math.PI;
  const link = 'https://schani.github.io/tiny-vienna/?x=' + q.x.toFixed(2) + '&z=' + q.z.toFixed(2) + '&az=' + az.toFixed(1) + '&walk';
  if (
    active &&
    process.env.SHARP_CROPS &&
    name.includes('stock-') &&
    !name.includes('(stretched UV)') &&
    (crops.get(name)?.ratio ?? 0) < ratio
  ) {
    crops.set(name, { ratio, link, at: q.toArray(), target: hit.toArray(), ids: active.map((r) => r.id) });
  }
  seen.set(key, { ratio, surface, target: hit.toArray().map(x => x.toFixed(3)).join(","), line: [ratio.toFixed(2), (1 / metres).toPrecision(5), distance.toFixed(2), name, source, link].join('\t') });
}
function audit(group, label, batch) {
  active = batch;
  group.updateMatrixWorld(true);
  const m = new Matrix4();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const {
      index,
      attributes: { position, uv },
      groups,
    } = o.geometry;
    if (!uv || !position) return;
    for (const part of Array.isArray(o.material) ? groups : [{ start: 0, count: index?.count ?? position.count }]) {
      const mat = Array.isArray(o.material) ? o.material[part.materialIndex] : o.material;
      if (!mat) continue;
      for (const map of new Set([mat.map, mat.alphaMap, mat.normalMap, mat.bumpMap, mat.emissiveMap])) {
        if (!map?.image?.width) continue;
        const w = map.image.width * map.repeat.x,
          h = map.image.height * map.repeat.y;
        const name = [label, o.name, mat.name, map.name, mat.userData.letters ? 'distance glyph source' : ''].filter(Boolean).join('/');
        const file = map.origin ?? (mat.userData.letters ? 'src/geometry/shopLetters.ts' : 'unattributed');
        for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
          if (o.isInstancedMesh) {
            o.getMatrixAt(j, m);
            m.premultiply(o.matrixWorld);
          } else m.copy(o.matrixWorld);
          for (let i = part.start; i < part.start + part.count; i += 3) {
            const u = index ? index.getX(i) : i,
              v = index ? index.getX(i + 1) : i + 1,
              t = index ? index.getX(i + 2) : i + 2;
            a.fromBufferAttribute(position, u).applyMatrix4(m);
            b.fromBufferAttribute(position, v).applyMatrix4(m);
            c.fromBufferAttribute(position, t).applyMatrix4(m);
            if (map.footprint) {
              const { x, y, z } = map.footprint;
              const on = uv.getY(u) >= 776 / 1430 ? z : uv.getX(u) >= 656 / 1192 ? y : x;
              const area = (uv.getX(v) - uv.getX(u)) * (uv.getY(t) - uv.getY(u)) - (uv.getY(v) - uv.getY(u)) * (uv.getX(t) - uv.getX(u));
              if (Math.abs(area) * on < plainLimit * ab.subVectors(b, a).cross(ac.subVectors(c, a)).length()) continue;
            }
            let scale = 1,
              design = '';
            if (mat.userData.press) {
              const x = (uv.getX(u) + uv.getX(v) + uv.getX(t)) / 3,
                y = (uv.getY(u) + uv.getY(v) + uv.getY(t)) / 3;
              const proof = presses.find(({ rect: [l, b, r, t] }) => x >= l && x <= r && y >= b && y <= t);
              if (proof) {
                scale = proof.scale;
                design = '/' + proof.key;
              }
            }
            record(
              name + design,
              design ? 'src/geometry/prints.ts' : file,
              scale * w * (uv.getX(v) - uv.getX(u)),
              scale * h * (uv.getY(v) - uv.getY(u)),
              scale * w * (uv.getX(t) - uv.getX(u)),
              scale * h * (uv.getY(t) - uv.getY(u)),
            );
          }
        }
      }
    }
  });
}
// Non-standard shaders. Keep their physical units explicit here so that
// reducing a sheet does not silently change the audit's assumptions.
function panel(name, file, x, y, z, nx, nz, w, h, density) {
  a.set(x - (nz * w) / 2, y - h / 2, z + (nx * w) / 2);
  b.set(x + (nz * w) / 2, y - h / 2, z - (nx * w) / 2);
  c.set(b.x, y + h / 2, b.z);
  record(name, file, w * density, 0, w * density, h * density);
  b.copy(c);
  c.set(a.x, y + h / 2, a.z);
  record(name, file, w * density, h * density, 0, h * density);
}
function special(M, traffic) {
  if (want('shops'))
    for (const r of JSON.parse(read('src/geometry/interiors.json'))) {
      // Orthographic footprint at the shop window. The true covered area
      // increases behind the window; card and depth disocclusions require rays.
      const density = Math.min(1350 / r.w, 840 / r.h);
      const views = [['centre', density]];
      if (r.close) views.push(r.fine ? ['detail', Math.min(960 / 1.152, 736 / 0.96)] : ['close', 480 / 1.8]);
      for (const [level, ppm] of views)
        panel('shop/' + r.slug + '/' + level, 'src/geometry/interiors.json', r.x, r.sill + r.h / 2, r.z, r.nx, r.nz, r.w, r.h, ppm);
    }
  // Vehicle bodies and stopping positions vary in motion. Evaluate their
  // atlas at surveyed parking spaces and on each route, not at the origin.
  if (want('vehicles')) {
    const file = 'src/geometry/life/plates.ts';
    const [, width, scale] = read(file).match(/const W = (\d+).*SCALE = (\d+)/);
    for (const [x, z, yaw, tall] of traffic.parkedCars)
      for (const side of [-1, 1]) {
        const nx = side * Math.sin(yaw),
          nz = side * Math.cos(yaw),
          half = tall >= 19 ? 2.6 : 2.15;
        panel('car/plate (nominal)', file, x + nx * half, 0.71, z + nz * half, nx, nz, 0.52, 0.112, (+width * scale) / 0.52);
      }
    const atlas = read('src/geometry/life/rideAtlas.ts'),
      sharp = +atlas.match(/const SHARP = ([\d.]+)/)[1];
    const rail = 'src/geometry/life/rail.ts';
    const railPPM = +read(rail).match(/hullPanels\(flexA, (\d+)/)[1];
    for (const { ref, pts } of traffic.tramRoutes)
      for (let i = 1; i < pts.length; i++) {
        const [x, z] = pts[i],
          dx = x - pts[i - 1][0],
          dz = z - pts[i - 1][1],
          len = Math.hypot(dx, dz);
        if (len < 0.1) continue;
        for (const side of [-1, 1]) {
          const nx = (side * dz) / len,
            nz = (-side * dx) / len;
          panel(
            'tram/' + ref + '/side (filtered atlas only)',
            rail,
            x + nx * 1.2,
            1.9,
            z + nz * 1.2,
            nx,
            nz,
            3,
            2.9,
            (ref === 'WLB' ? 56 : railPPM) * sharp * 0.55,
          );
        }
        panel(
          'tram/' + ref + '/destination (filtered atlas only)',
          'src/geometry/life/rideAtlas.ts',
          x,
          2.85,
          z,
          dx / len,
          dz / len,
          1.7,
          0.26,
          120 * sharp,
        );
      }
  }
  if (want('statues')) {
    for (const r of json('statues')) {
      const base = 'public/data/statues/';
      if (!existsSync(base + r.id + '.webp') && !existsSync(base + r.id + '-front.webp')) continue;
      const l = r.lods[0],
        bin = statueBytes(readFileSync(base + r.id + '.bin'), l);
      const g = new BufferGeometry();
      g.setAttribute('position', new InterleavedBufferAttribute(new InterleavedBuffer(new Int16Array(bin, 0, l.n * 4), 4), 3, 0));
      const paint = new Uint8Array(bin, l.n * 12, l.n * 4);
      g.setAttribute(
        'aCover',
        new BufferAttribute(
          Int8Array.from({ length: l.n }, (_, i) => (paint[4 * i + 3] === 32 ? -1 : 0)),
          1,
        ),
      );
      g.setIndex(new BufferAttribute(new (l.wide ? Uint32Array : Uint16Array)(bin, l.n * 16, l.i), 1));
      const mesh = new Mesh(g);
      mesh.position.set(...l.c);
      mesh.scale.setScalar(l.s);
      const result = projectReliefs(r.id, mesh);
      if (!result) continue;
      const mat = new MeshBasicMaterial();
      mesh.material = [
        mat,
        ...result.panels.map(({ file, footprint }) => {
          const [width, height] = execFileSync('identify', ['-ping', '-format', '%w %h', base + file + '.webp'], { encoding: 'utf8' })
            .split(' ')
            .map(Number);
          const t = new Texture({ width, height });
          t.name = file;
          t.footprint = footprint;
          t.origin = 'src/geometry/reliefProjection.ts';
          return new MeshBasicMaterial({ map: t });
        }),
      ];
      const frame = new Group();
      frame.add(mesh);
      frame.position.set(r.x, r.y ?? 0.2, r.z);
      frame.scale.setScalar(r.scale ?? 1);
      frame.rotation.y = ((180 - r.facing) * Math.PI) / 180;
      audit(frame, 'statue/' + r.id);
    }
  }
}

function hall(M, name) {
  const dom = name === 'dom',
    { pictures, indices, solids } = json(name + '/scene');
  const p = indices
    ? Float32Array.from({ length: indices.length * 10 }, (_, i) => pictures[indices[Math.floor(i / 10)] * 10 + (i % 10)])
    : pictures;
  ways = dom ? new M.Plan(solids) : new M.Rooms();
  frame = new Matrix4()
    .makeRotationY(((dom ? -35 : 127) * Math.PI) / 180)
    .setPosition(...(dom ? [219.82, 0, -275.37] : [-247.81, 0, -8.1]));
  sites.clear();
  for (let i = 0; i < p.length; i += 30) {
    a.fromArray(p, i);
    b.fromArray(p, i + 10);
    c.fromArray(p, i + 20);
    const u = p[i + 6],
      v = p[i + 7],
      sheet = Math.floor((u + p[i + 16] + p[i + 26]) / 3);
    let [w, h] = (dom
      ? [
          [2048, 4668],
          [2048, 4080],
          [1024, 1232],
          [1600, 1024],
        ]
      : [
          [4096, 4096],
          [2048, 1408],
        ])[sheet] ?? [1, 1];
    const cut =
      dom &&
      !sheet &&
      Object.entries(M.SHEET).find(([, r]) => u >= r[0] - 0.0001 && u <= r[2] + 0.0001 && v >= r[1] - 0.0001 && v <= r[3] + 0.0001);
    const detail = cut && M.cuts.find(([key]) => key === cut[0]);
    if (detail) {
      const [l, b, r, t] = cut[1];
      w = detail[4] / (r - l);
      h = detail[5] / (t - b);
    }
    // Only the lower sheet is visible while a detail image loads.
    // Glyph outlines are continuous and have no fixed screen-pixel ratio.
    if (cut && /^slab/.test(cut[0]) && Math.abs(p[i + 8] - 18) < 0.5) continue;
    record(
      name + '/' + (cut ? cut[0] : ['sheet', 'print', 'chapel', 'icons'][sheet]),
      'public/data/' + name + '/scene.json',
      w * (p[i + 16] - u),
      h * (p[i + 17] - v),
      w * (p[i + 26] - u),
      h * (p[i + 27] - v),
    );
  }
  ways = frame = null;
  sites.clear();
}
// A neutral plaster channel for the rounded corners. The window holes come
// from the sheet's numerical specification below, not the colour texture.
const flat = new Uint8ClampedArray(4 * 2048 * 2048).fill(92);
// Headless canvas for texture-only draws. Use approximate typesetting for glyph
// quads. Raised letters on hand-built fronts are the actual stroke triangles.
const contexts = new Proxy(
  {
    createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
    getImageData: (x, y, width, height) => ({ width, height, data: flat }),
    measureText: (s) => ({
      width: s.length * 58,
      actualBoundingBoxLeft: 0,
      actualBoundingBoxRight: s.length * 58,
      actualBoundingBoxAscent: 70,
      actualBoundingBoxDescent: 20,
    }),
  },
  { get: (t, k) => t[k] ?? (() => ({ addColorStop() {}, data: [] })) },
);
globalThis.Path2D = class {};
globalThis.window = { innerWidth: 1000, innerHeight: 1000 };
globalThis.document = { createElement: () => ({ getContext: () => contexts, style: {} }), createElementNS: () => ({ style: {} }) };
globalThis.fetch = async (u) => new Response(readFileSync(join(root, 'public', u)));
async function run() {
  const modules = readdirSync('src/geometry/landmarks')
    .filter((f) => f.endsWith('.ts'))
    .map((f) => `'./landmarks/${f}':()=>import('./landmarks/${f}')`);
  const places = read('src/geometry/heroes.ts').match(/const PLACES:[^;]+;/)[0];
  await build({
    stdin: {
      resolveDir: join(root, 'src/geometry'),
      loader: 'ts',
      contents: `
      export ${places}
      export {shapeFor,refine,onCars} from './life/carModels';
      export {rng} from './life/kit';
      export {buildWalkMap} from './life/walkmap';
      export {Plan} from './dom/plan';
      export {Rooms} from './prunksaal/ways';
      export {cellOf,SHEET as prints} from './prints';
      export {scaleOf} from './press';
      export {SHEET} from './dom/sheet';
      export {cuts} from '../render/domDetail';
      export {buildStreetscape, standingBikes} from './streetscape';
      export {streetKiosk} from './kiosk';
      export {meshes as parts} from './heroes/iconicKit';
      export {buildHeroShopfronts} from './heroShopfronts';

      export {buildHero} from './heroWorks';
      export {LANDMARK_FILES} from './heroes';
      export {recordsOf,openRoofs} from './houseWorks';
      export {setStreetscapeSurfaces} from './streetscape';
      export {buildBuildings} from './buildings';
      export {correct} from './corrections';
      export {painted} from '../palette';
      export {FRONTS} from './fronts';
      export {PIECES} from './fronts/pieces';
    `,
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    splitting: true,
    outdir: dir,
    entryNames: 'models',
    outExtension: { '.js': '.mjs' },
    logLevel: 'error',
    plugins: [
      await groundFiles(root),
      {
        name: 'sharp',
        setup(b) {
          b.onLoad({ filter: /\/heroWorks\.ts$/ }, ({ path }) => ({
            loader: 'ts',
            contents: read(path).replace(/const LANDMARKS = .*;/, 'const LANDMARKS = {' + modules.join(',') + '};'),
          }));
          b.onLoad({ filter: /\.ts$/ }, ({ path }) => {
            let contents = read(path);
            if (masonry && path.endsWith('/heroes/iconicKit.ts')) {
              contents = contents.replace('this.tint.push(m);', `
                if (/^(ashlar|clinker|slab|brick|rub)#/.test(m)) globalThis.inspectJoints(m,new Error().stack);
                this.tint.push(m);`);
            }
            if (!contents.includes('CanvasTexture(') && !contents.includes('DataTexture(')) return;
            return {
              loader: 'ts',
              contents: contents.replace(
                /new (?:THREE\.)?(?:Canvas|Data)Texture\([^();\n]*\)/g,
                (t, i) =>
                  'Object.assign(' +
                  t +
                  ',{origin:' +
                  JSON.stringify(path.slice(root.length + 1) + ':' + contents.slice(0, i).split('\n').length) +
                  '})',
              ),
            };
          });
        },
      },
    ],
  });
  const M = await import(join(dir, 'models.mjs'));
  const city = json('innere-stadt'),
    roads = json('roads-detail');
  M.correct(city, roads);
  const roofs = M.openRoofs(Uint8Array.from(readFileSync('public/data/roofs.bin')).buffer, json('ridges'));
  const { records: all } = M.recordsOf(city, roads.context, json('context-meta'), roofs);
  M.setStreetscapeSurfaces(roads, city.parks);
  const tasks = [...Object.keys(M.PLACES).map((k) => [k, []]), ...M.LANDMARK_FILES.map(([k, f]) => ['landmarks/' + k, f.replaces])];
  for (const name of ['dom', 'prunksaal']) if (want(name)) hall(M, name);
  const streets = json('streetscape');
  grid = M.buildWalkMap(city, json('traffic'), json('statues'), streets, roads, Object.values(await landmarkWalks(root)));
  await MeshoptDecoder.ready;
  const traffic = json('traffic');
  special(M, traffic);
  const edges = process.env.SHARP_EDGES && contours(process.env.SHARP_EDGES, grid, focal);
  if (edges && want('vehicles')) {
    // Surveyed spaces, before the traffic simulation's collision corrections.
    const cars = new Map();
    for (const [x,z,yaw,tall=15] of traffic.parkedCars) {
      const own = M.rng(Math.abs(Math.round(x * 97 + z * 7919)) + 1);
      const choices = tall >= 21 ? ['van'] : tall >= 19 ? ['bussy'] :
        tall >= 16 ? ['etron','etron','etron','estate'] :
        tall >= 14 ? ['hatch','leon','c3','estate','estate','tesla','etron'] :
        ['hatch','leon','mkz','mkz','coupe','tesla','estate','mini'];
      const model = choices[Math.floor(own()*choices.length)];
      if (!cars.has(model)) cars.set(model, []);
      cars.get(model).push([x,z,yaw]);
    }
    for (const [model,spaces] of cars) {
      await new Promise(resolve => { M.onCars(resolve); M.refine(model); });
      const g = M.shapeFor(model,0).shape.solid;
      for (const [x,z,yaw] of spaces)
        edges.measure(g,new Matrix4().makeRotationY(yaw).setPosition(x,grid.height(x,z),z),
          'car/'+model,'public/data/vehicles/'+model+'.bin',.0001);
    }
  }
  sites.clear();
  if (want('street')) {
    const { group } = await M.buildStreetscape(streets, () => true, new MeshStandardMaterial(), new MeshBasicMaterial());
    presses = Object.keys(M.prints).map((key) => ({ key, rect: M.cellOf(key), scale: M.scaleOf(key) }));
    audit(group, 'street');
    if (edges) {
      // Street kiosks are merged by material across town. Recover their
      // individual bounds before merging. Bicycles are populated by the
      // street builder but drawn through the vehicle fleet.
      await new Promise(resolve => { M.onCars(resolve); M.refine('bike'); });
      const cycle = M.shapeFor('bike',0).shape.solid;
      for (const {x,z,yaw} of M.standingBikes)
        edges.measure(cycle,new Matrix4().makeRotationY(yaw).setPosition(x,grid.height(x,z),z),
          'street/bicycle','public/data/vehicles/bike.bin',.0001);
      for (const [x,z,yaw,,name] of streets.kiosks) {
        const part = M.streetKiosk(x,name);
        if (!part) continue;
        const matrix = new Matrix4().makeRotationY(yaw).setPosition(x,grid.height(x,z),z);
        for (const mesh of M.parts(part,{buildings:[]}))
          edges.measure(mesh.geometry,matrix,'street/kiosk/'+name,'src/geometry/kiosk.ts');
      }
      const names = new Set();
      group.traverse(o => {
        if (!o.isMesh) return;
        names.add(o.name);
        if (!/bench|lamp|bin|bollard|bike|cycle|rack|stall|kiosk|cafe|chair|table|sg-|wienmobil|clock|phone|postbox|trinkbrunnen|ticket|dogbag|cigarette|citylight|litfass|waste|furniture|shelter|stand|stehtisch|lantern|taxi|elevator|signals|info/i.test(o.name)) return;
        const m = new Matrix4();
        for (let j=0; j<(o.isInstancedMesh?o.count:1); j++) {
          if (o.isInstancedMesh) { o.getMatrixAt(j,m); m.premultiply(o.matrixWorld); }
          else m.copy(o.matrixWorld);
          edges.measure(o.geometry,m,'street/'+o.name,'src/geometry/'+(o.name.startsWith('bin-')?'litterBin':'streetscape')+'.ts');
        }
      });
      console.error([...names].sort().join(','), edges.count());
    }
  }
  for (const [name, ids] of tasks) {
    if (!masonry && !want(name) && !process.argv.includes('--heroes')) continue;
    landmark = name;
    const {
      hero: { group },
    } = await M.buildHero(name, city, all, ids);
    if (!masonry) audit(group, name);
    console.error(name, sampled, seen.size);
    sites.clear();
  }
  if (want('houses')) {
    const skip = new Set([...Object.values(JSON.parse(read('src/geometry/replaced.json'))).flat(), ...M.LANDMARK_FILES.flatMap(([, f]) => f.replaces)]);
    const houses = all.filter((b) => !skip.has(b.id) && !b.name.startsWith('Stephansdom'));
    const shops = json('shops'),
      facades = M.painted(json('facades'));
    const fronts = { fronts: M.FRONTS, pieces: M.PIECES, brought: new Set([...M.FRONTS.values()].flatMap((f) => f.parts ?? [])) };
    audit(
      M.buildHeroShopfronts(city.buildings, shops, (b) => skip.has(b.id), []),
      'hero shops',
    );
    for (let i = 0; i < houses.length; i += 24) {
      if (i % 240 === 0) console.error(i, houses.length, sampled, seen.size);
      const batch = houses.slice(i, i + 24);
      sites.clear();
      audit(M.buildBuildings(batch, undefined, shops, roofs, facades, fronts).group, 'houses', batch);
    }
  }
}
try {
  await run();
  if (masonry) {
    if (!mapped) throw Error('Masonry probe saw no mapped faces');
    console.error(mapped,'mapped triangles,',doubles.size,'suspect block recipes');
    for (const [key,count] of doubles) console.error(key,count);
    if (doubles.size) process.exitCode=1;
  }
} finally {
  console.error({ sampled, constant, fields: seen.size });
  if (process.env.SHARP_CROPS) writeFileSync(process.env.SHARP_CROPS, JSON.stringify(Object.fromEntries(crops)));
  const order = process.argv.includes('--priority');
  console.log((order ? 'inspection group\t' : '') + 'px/texel\ttexels/m\tmetres\tplace\tsource\tview');
  if (process.env.SHARP_FIELDS) {
    const out = process.env.SHARP_FIELDS;
    writeFileSync(out, 'px/texel\ttexels/m\tmetres\tplace\tsource\tview\tarea_m2\ttarget\n');
    for (const r of seen.values()) appendFileSync(out, r.line + '\t' + r.surface.toPrecision(6) + '\t' + r.target + '\n');
  }
  const rows = [...seen.values()].sort((a, b) => b.ratio - a.ratio).map((r) => r.line);
  for (const line of order ? ranked(rows) : rows) console.log(line);
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
process.stdout.write('', () => process.exit(process.exitCode ?? 0));

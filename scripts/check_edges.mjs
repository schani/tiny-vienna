// node scripts/check_edges.mjs [--details] [houses | stephansdom | khm | …]
// Audit the near meshes at model street level. Includes hidden and indoor edges,
// so counts are upper bounds, not a claim that a camera can see every one.
// The first count is geometric, the second omits materials covered by the
// walking bevel shader. --details prints the position of each finding.
import { readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build, stop } from 'esbuild';
import { Vector3, Matrix4, Group, Mesh, MeshStandardMaterial, Box3, BufferGeometry, BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute } from 'three';
import { groundFiles } from './relief.mjs';

const details = process.argv.includes('--details');
const only = process.argv.slice(2).filter((s) => s !== '--details');
const want = (name) => !only.length || only.some((s) => name.includes(s));
const root = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), 'edges-'));
const read = (path) => readFileSync(path, 'utf8');
const json = (name) => JSON.parse(read('public/data/' + name + '.json'));
const shader = read('src/postprocess/pipeline.ts');
// A structural guard for the close-range pass, not a pixel visibility test.
// The old shader deliberately returned early when the radius exceeded 11 px.
const bevel = shader.slice(shader.indexOf('vec3 rounded('), shader.indexOf('void main()', shader.indexOf('vec3 rounded(')));
const rounded = /if \(uFoot > 0.5[^;]+\) col = rounded\(place, pC, col\)/.test(shader) &&
  bevel.includes('radius * bend') && !bevel.includes('near <= 0.0') && !bevel.includes('reach >');
const total = [0, 0, 0],
  cathedral = [0, 0, 0];
const cos = Math.cos((40 * Math.PI) / 180);
const mm = (v) => Math.round(1000 * v);
const point = (p) => [mm(p.x), mm(p.y), mm(p.z)].join(',');
const stats = new Map();
function record(name, kit, p, wedge, covered) {
  const key = name + '\t' + kit;
  if (!stats.has(key)) stats.set(key, [0, 0, 0]);
  for (const row of [stats.get(key), total, ...(name.startsWith('stephansdom/') ? [cathedral] : [])]) {
    if (wedge) row[2]++;
    else {
      row[0]++;
      if (!covered) row[1]++;
    }
  }
  if (details && (wedge || !covered)) console.log(key, wedge ? 'wedge' : 'hard', point(p), 'mm');
}

// Horizontal sections through upright faces. Detect crossings at < 4 degrees
// and overlapping coplanar skins. Exclude end contacts and adjacent triangles.
function section(grid, name, kit, a, b, c) {
  const h = Math.max(0.25, Math.ceil((a.y + 0.001) * 4) / 4);
  if (h >= c.y - 0.001 || h > 6.2) return;
  const at = (u, v) => u.clone().lerp(v, (h - u.y) / (v.y - u.y));
  const p = at(a, c),
    q = h < b.y ? at(a, b) : at(b, c);
  const dx = q.x - p.x,
    dz = q.z - p.z,
    l = Math.hypot(dx, dz);
  if (l < 0.15) return;
  const x = dx / l,
    z = dz / l;
  for (let i = Math.floor(Math.min(p.x, q.x) / 3); i <= Math.floor(Math.max(p.x, q.x) / 3); i++)
    for (let j = Math.floor(Math.min(p.z, q.z) / 3); j <= Math.floor(Math.max(p.z, q.z) / 3); j++) {
      const key = (i * 5000 + j) * 100 + h * 4;
      if (!grid.has(key)) grid.set(key, []);
      const here = grid.get(key);
      for (const s of here) {
        const det = x * s.z - z * s.x;
        if (Math.abs(det) > 0.07) continue;
        const u = s.p.x - p.x,
          v = s.p.z - p.z;
        let t;
        if (Math.abs(det) < 0.0001) {
          if (Math.abs(u * z - v * x) > 0.00015) continue;
          const lo = u * x + v * z,
            hi = lo + s.l * (x * s.x + z * s.z);
          const left = Math.max(0, Math.min(lo, hi)),
            right = Math.min(l, Math.max(lo, hi));
          if (right - left < 0.15) continue;
          t = (left + right) / 2;
        } else {
          t = (u * s.z - v * s.x) / det;
          const r = (u * z - v * x) / det;
          if (t < 0.01 || t > l - 0.01 || r < 0.01 || r > s.l - 0.01) continue;
        }
        const cross = new Vector3(p.x + x * t, h, p.z + z * t);
        if (Math.floor(cross.x / 3) === i && Math.floor(cross.z / 3) === j) record(name, kit, cross, true, false);
      }
      here.push({ p, x, z, l });
    }
}

function audit(group, label, buildings) {
  group.updateMatrixWorld(true);
  const grid = new Map(),
    edges = new Map();
  const v = [new Vector3(), new Vector3(), new Vector3()],
    n = new Vector3(),
    d = new Vector3();
  group.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry.attributes.position || o.userData.lod?.over > 0) return;
    const { position: p, aBld, normal } = o.geometry.attributes,
      idx = o.geometry.index?.array;
    const covered = rounded && !!normal && [o.material].flat().every((m) =>
      m.defines?.G_SHARP === undefined && m.defines?.G_GHOST === undefined && !m.isMeshBasicMaterial && !m.isShaderMaterial);
    const matrix = new Matrix4();
    for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(j, matrix);
        matrix.premultiply(o.matrixWorld);
      } else matrix.copy(o.matrixWorld);
      for (let i = 0; i + 2 < (idx?.length ?? p.count); i += 3) {
        for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, idx ? idx[i + k] : i + k).applyMatrix4(matrix);
        const [a, b, c] = v;
        if (!Number.isFinite(a.x + a.y + a.z + b.x + b.y + b.z + c.x + c.y + c.z)) throw Error('Invalid coordinates in ' + label + ' triangle ' + i / 3);
        if (Math.min(a.y, b.y, c.y) > 6.2 || Math.max(a.y, b.y, c.y) < 0.2) continue;
        n.subVectors(b, a).cross(d.subVectors(c, a)).normalize();
        if (n.lengthSq() < 0.9) continue;
        const id = aBld && buildings?.[aBld.getX(aBld.isInstancedBufferAttribute ? j : idx ? idx[i] : i) - 1]?.id;
        const name = id || label;
        const kit = p.origin?.[i / 3] || o.geometry.type;
        if (Math.abs(n.y) < 0.12 && Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y) > 0.15)
          section(grid, name, kit, ...[a, b, c].sort((u, v) => u.y - v.y));
        for (let k = 0; k < 3; k++) {
          const u = v[k],
            w = v[(k + 1) % 3];
          if (Math.min(u.y, w.y) > 6.2 || Math.max(u.y, w.y) < 0.2 || u.distanceToSquared(w) <= 0.0225) continue;
          const x = point(u),
            y = point(w),
            key = x < y ? x + ' ' + y : y + ' ' + x;
          const prev = edges.get(key);
          if (!prev) {
            edges.set(key, { n: n.clone(), x, covered });
            continue;
          }
          if (prev.x === x) continue;
          edges.delete(key);
          if (n.dot(prev.n) < cos && d.subVectors(v[(k + 2) % 3], u).dot(prev.n) < -0.0001)
            record(name, kit, u, false, covered && prev.covered);
        }
      }
    }
  });
}

// Name the kit operation in the diagnostic bundle only. Preserve provenance
// when a bay is copied, then when Part is split into meshes by surface.
function traceKit(source) {
  return (
    source
      .replace('tint: Mat[] = [];', 'tint: Mat[] = []; origin = [];')
      .replace('this.tint.push(m);', 'this.tint.push(m); this.origin.push(this.op);')
      .replace('this.softs.all[n] =', 'this.origin[n] = p.origin[i]; this.softs.all[n] =')
      .replace('this.tint.push(p.tint[i]);', '{ this.tint.push(p.tint[i]); this.origin[at+i] = p.origin[i]; }')
      .replace('const seen = p.rooms[i];', '(lot.origin ??= []).push(p.origin[i]); const seen = p.rooms[i];')
      .replace('({ kind, fine, pos, nor, col, uv, room, shop })', '({ kind, fine, pos, nor, col, uv, room, shop, origin })')
      .replace("geo.setAttribute('normal'", "geo.attributes.position.origin = origin; geo.setAttribute('normal'") +
    `
    for (const key of ['courses','box','run','wall','lathe','prism','arc','quad','tri']) {
      const fn=Part.prototype[key];
      Part.prototype[key]=function(...args) {
        const old=this.op; this.op=old || key;
        try { return fn.apply(this,args); } finally { this.op=old; }
      };
    }`
  );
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
// The street uses the detailed exterior, not the map's replacement mesh.
// Read the leaf clusters of the published pages with the renderer's decoder.
// Positions below are in cathedral coordinates, before its rigid placement.
function outside(M) {
  const reader = new M.Reader();
  for (const name of ['foot', 'front', 'nave', 'choir', 'south', 'north', 'west', 'ridge']) {
    const label = 'stephansdom/' + name;
    if (!want(label)) continue;
    const group = new Group();
    for (const piece of json('dom-out/' + name).pieces) {
      const base = 'public/data/dom-out/' + piece.name;
      const shape = new M.Shape(base, Uint8Array.from(readFileSync(base + '.twg')).buffer);
      const box = new Box3(new Vector3(...shape.lo), new Vector3(...shape.hi));
      const places = piece.places.map((a) => new Matrix4().fromArray(a)).filter((m) => box.clone().applyMatrix4(m).min.y <= 6.2);
      if (!places.length) continue;
      const files = new Map();
      for (const p of shape.pages) {
        if (!files.has(p.part)) files.set(p.part, readFileSync(base + '.' + p.part + '.pages'));
        const data = M.page(p.corners, p.indices, p.clusters, p.groups);
        M.code(reader.open(files.get(p.part).subarray(p.at, p.at + p.bytes)), data, shape.step);
        const indices = [];
        for (let j = 0; j < data.parts.length; j += 3) {
          const start = data.parts[j + 1], end = start + data.parts[j + 2];
          if (data.parts[j] < 0) for (let i = start; i < end; i++) indices.push(data.index[i]);
        }
        if (!indices.length) continue;
        const raw = new Int32Array(data.corners.buffer);
        const positions = Float32Array.from({ length: p.corners * 3 }, (_, i) => raw[Math.floor(i / 3) * 5 + i % 3] * shape.step);
        const geo = new BufferGeometry().setIndex(indices).setAttribute('position', new BufferAttribute(positions, 3));
        // HAND_OUT writes the octahedral normals in the last eight bytes of each vertex.
        geo.setAttribute('normal', new InterleavedBufferAttribute(new InterleavedBuffer(new Int16Array(raw.buffer), 10), 2, 6, true));
        geo.type = 'OutKit/' + piece.name;
        for (const m of places) {
          const mesh = new Mesh(geo, exterior);
          mesh.applyMatrix4(m);
          group.add(mesh);
        }
      }
    }
    audit(group, label);
    console.error(label, cathedral.join(' '));
  }
}
const exterior = new MeshStandardMaterial();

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
      export {Shape} from '../render/clusters';
      export {Reader, page, code} from '../render/pages';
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
        name: 'edges',
        setup(b) {
          b.onLoad({ filter: /\/heroWorks\.ts$/ }, ({ path }) => ({
            loader: 'ts',
            contents: read(path).replace(/const LANDMARKS = .*;/, 'const LANDMARKS = {' + modules.join(',') + '};'),
          }));
          b.onLoad({ filter: /\/iconicKit\.ts$/ }, ({ path }) => ({ loader: 'ts', contents: traceKit(read(path)) }));
        },
      },
    ],
  });
  const M = await import(join(dir, 'models.mjs'));
  const city = json('innere-stadt'),
    roads = json('roads-detail');
  M.correct(city, roads);
  const roofs = M.openRoofs(Uint8Array.from(readFileSync('public/data/roofs.bin')).buffer, json('ridges'));
  const {records: all} = M.recordsOf(city, roads.context, json('context-meta'), roofs);
  M.setStreetscapeSurfaces(roads, city.parks);
  const tasks = [...Object.keys(M.PLACES).map((k) => [k, []]), ...M.LANDMARK_FILES.map(([k, f]) => ['landmarks/' + k, f.replaces])];
  outside(M);
  for (const [name, ids] of tasks) {
    if (name.startsWith('stephansdom/')) continue;
    if (!want(name)) continue;
    const {
      hero: { group },
    } = await M.buildHero(name, city, all, ids);
    audit(group, name);
    console.error(name, total.join(' '));
  }
  if (want('houses')) {
    const skip = new Set([...JSON.parse(read('src/geometry/replaced.json')), ...M.LANDMARK_FILES.flatMap(([, f]) => f.replaces)]);
    const houses = all.filter((b) => !skip.has(b.id) && !b.name.startsWith('Stephansdom'));
    const shops = json('shops'),
      facades = M.painted(json('facades'));
    const fronts = { fronts: M.FRONTS, pieces: M.PIECES, brought: new Set([...M.FRONTS.values()].flatMap((f) => f.parts ?? [])) };
    for (let i = 0; i < houses.length; i += 24) {
      const batch = houses.slice(i, i + 24);
      audit(M.buildBuildings(batch, undefined, shops, roofs, facades, fronts).group, 'houses', batch);
    }
  }
  console.log('building\toperation\tconvex\tuncovered\tcrossings/overlaps');
  for (const [key, row] of stats) console.log(key + '\t' + row.join('\t'));
  console.log('cathedral exterior', ...cathedral);
  console.log('total', ...total);
  if (!rounded || !total[0] || total[1]) process.exitCode = 1;
  // The old overlapping plinths gave 224 and 214 contacts respectively.
  // Other parts of these buildings still meet inside the masonry.
  for (const [name, limit] of [['landmarks/khm', 144], ['landmarks/nhm', 141]]) {
    if (!want(name)) continue;
    const contacts = [...stats].filter(([key]) => key.startsWith(name + '\t')).reduce((n, [, row]) => n + row[2], 0);
    if (contacts > limit || !stats.has(name + '\trun')) {
      console.error(name, 'check plinth contacts and kit attribution', contacts, 'allowed', limit);
      process.exitCode = 1;
    }
  }
  if (!only.length && !cathedral[0]) process.exitCode = 1;
}
try {
  await run();
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
// Three's texture loaders can leave pending timers in a headless environment.
process.stdout.write('', () => process.exit(process.exitCode ?? 0));

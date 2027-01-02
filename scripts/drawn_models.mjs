// One source of rendered triangle buffers for check_edges and check_open_shapes.
import { readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build, stop } from 'esbuild';
import {
  Vector3,
  Matrix4,
  Group,
  Mesh,
  MeshStandardMaterial,
  Box3,
  BufferGeometry,
  BufferAttribute,
  InterleavedBuffer,
  InterleavedBufferAttribute,
} from 'three';
import { groundFiles } from './relief.mjs';
const root = process.cwd();
const read = (path) => readFileSync(path, 'utf8');
const json = (name) => JSON.parse(read('public/data/' + name + '.json'));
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
function outside(M, audit, want, full) {
  const reader = new M.Reader();
  for (const name of ['foot', 'front', 'nave', 'choir', 'south', 'north', 'west', 'ridge']) {
    const label = (full ? 'foot/' : 'stephansdom/') + name;
    if (!want(label)) continue;
    const group = new Group();
    for (const piece of json('dom-out/' + name).pieces) {
      const base = 'public/data/dom-out/' + piece.name;
      const shape = new M.Shape(base, Uint8Array.from(readFileSync(base + '.twg')).buffer);
      const box = new Box3(new Vector3(...shape.lo), new Vector3(...shape.hi));
      const places = piece.places.map((a) => new Matrix4().fromArray(a)).filter((m) => full || box.clone().applyMatrix4(m).min.y <= 6.2);
      if (!places.length) continue;
      const files = new Map();
      for (const p of shape.pages) {
        if (!files.has(p.part)) files.set(p.part, readFileSync(base + '.' + p.part + '.pages'));
        const data = M.page(p.corners, p.indices, p.clusters, p.groups);
        M.code(reader.open(files.get(p.part).subarray(p.at, p.at + p.bytes)), data, shape.step);
        const indices = [];
        for (let j = 0; j < data.parts.length; j += 3) {
          const start = data.parts[j + 1],
            end = start + data.parts[j + 2];
          if (data.parts[j] < 0) for (let i = start; i < end; i++) indices.push(data.index[i]);
        }
        if (!indices.length) continue;
        const raw = new Int32Array(data.corners.buffer);
        const positions = Float32Array.from({ length: p.corners * 3 }, (_, i) => raw[Math.floor(i / 3) * 5 + (i % 3)] * shape.step);
        const geo = new BufferGeometry().setIndex(indices).setAttribute('position', new BufferAttribute(positions, 3));
        // HAND_OUT writes the octahedral normals in the last eight bytes of each vertex.
        geo.setAttribute('normal', new InterleavedBufferAttribute(new InterleavedBuffer(new Int16Array(raw.buffer), 10), 2, 6, true));
        geo.type = 'OutKit/' + piece.name;
        for (const m of places) {
          const mesh = new Mesh(geo, exterior);
          mesh.applyMatrix4(m);
          group.add(mesh);
        }
        if (full) {
          group.position.copy(M.ORIGIN);
          group.rotation.y = M.TURN;
          audit(group, label);
          group.clear();
        }
      }
    }
    if (!full) audit(group, label);
  }
}
const exterior = new MeshStandardMaterial();

export async function drawnModels({ audit, want, start, full = false, batchSize = 24, houseIds }) {
  const dir = mkdtempSync(join(tmpdir(), 'models-'));
  try {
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
      ${
        full
          ? `export {ORIGIN,TURN} from './stephansdom';
      export {buildWalkMap} from './life/walkmap';
      export {indexBodies} from './life/meshSolids';
      export {belowAt,belowFree,loadBelow} from './below';
      export {BOOKSHOP_FOOTPRINT} from './context';
      export {setStreetscapeData} from './streetscape';
      export {buildFurniture,furnitureSpace} from './ground';
      export {indexFootprints} from './footprints';
      export {MeshoptDecoder} from 'meshoptimizer/decoder';
      export {statueBytes,statueMesh} from './statueMesh';`
          : ''
      }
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
            if (full) {
              b.onLoad({ filter: /\/life\/walkmap\.ts$/ }, ({ path }) => ({
                loader: 'ts',
                contents: read(path).replace('return grid;', 'grid.accessibleFloors=floors; return grid;'),
              }));
              b.onLoad({ filter: /\/water\/lift\.ts$/ }, ({ path }) => ({
                loader: 'ts',
                contents: read(path).replace('if (thin) m.material', 'if (thin) m.name="quay-ironwork"; if (thin) m.material'),
              }));
            }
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
    const { records: all } = M.recordsOf(city, roads.context, json('context-meta'), roofs);
    M.setStreetscapeSurfaces(roads, city.parks);
    const tasks = [...Object.keys(M.PLACES).map((k) => [k, []]), ...M.LANDMARK_FILES.map(([k, f]) => ['landmarks/' + k, f.replaces])];
    await start?.(M, city, roads, all, tasks);
    outside(M, audit, want, full);
    for (const [name, ids] of tasks) {
      if (!full && name.startsWith('stephansdom/')) continue;
      if (!want(name)) continue;
      const {
        hero: { group },
      } = await M.buildHero(name, city, all, ids);
      audit(group, name);
    }
    if (want('houses')) {
      const skip = new Set([...Object.values(JSON.parse(read('src/geometry/replaced.json'))).flat(), ...M.LANDMARK_FILES.flatMap(([, f]) => f.replaces)]);
      const houses = all.filter((b) => (!houseIds || houseIds.has(b.id)) && !skip.has(b.id) && !b.name.startsWith('Stephansdom'));
      const shops = json('shops'),
        facades = M.painted(json('facades'));
      const fronts = { fronts: M.FRONTS, pieces: M.PIECES, brought: new Set([...M.FRONTS.values()].flatMap((f) => f.parts ?? [])) };
      for (let i = 0; i < houses.length; i += batchSize) {
        const batch = houses.slice(i, i + batchSize);
        audit(M.buildBuildings(batch, undefined, shops, roofs, facades, fronts).group, 'houses', batch);
      }
    }
  } finally {
    await stop();
    rmSync(dir, { recursive: true, force: true });
  }
}

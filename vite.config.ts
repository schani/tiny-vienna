import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { deflateRaw, inflateRawSync, gzip } from 'node:zlib';
import { buildSync } from 'esbuild';
import { defineConfig, type Plugin } from 'vite';
import { packStatueMesh, packFarStatueMesh } from './scripts/pack_statue_mesh.mjs';
import { duplicates } from './scripts/duplicates.mjs';
import { packedJson } from './src/cityFiles';
import { encodeRoadsPayload } from './src/geometry/roadsPack';

/** Builds a small lookup table (house -> street chunks, absorbed parts, lazy street loaders) so workers only load the streets they build. */
function frontsIndex(): Plugin {
  const ID = 'virtual:fronts-index', RESOLVED = '\0' + ID;
  let cached: string | null = null;
  const generate = (): string => {
    const entry = resolve('src/geometry/fronts/streets/index.ts');
    const src = readFileSync(entry, 'utf8');
    const fileOf: Record<string, string> = {};
    for (const [, name, rel] of src.matchAll(/import\s+\*\s+as\s+(\w+)\s+from\s+['"]\.\/([^'"]+)['"]/g)) fileOf[name] = rel;
    const out = buildSync({ entryPoints: [entry], bundle: true, write: false, format: 'cjs', platform: 'node', external: ['three'], logLevel: 'silent' });
    // Evaluate in a short-lived child process so transitive module initialisers (e.g. MessageChannel in breath.ts) cannot leave open handles in Vite.
    const extract = `
      const code = require('fs').readFileSync(0, 'utf8');
      const mod = { exports: {} };
      new Function('require', 'module', 'exports', code)(require, mod, mod.exports);
      const streets = mod.exports.STREETS || {};
      const pieceStreet = {};
      for (const [s, m] of Object.entries(streets)) for (const k of Object.keys(m.pieces || {})) pieceStreet[k] = s;
      const houseStreets = {}, brought = new Set();
      for (const [s, m] of Object.entries(streets)) {
        for (const p of m.fronts) {
          const list = new Set([s]);
          for (const mem of p.members) if (mem.is === 'piece' && mem.name && pieceStreet[mem.name]) list.add(pieceStreet[mem.name]);
          houseStreets[p.house] = [...list];
          if (p.parts) for (const id of p.parts) brought.add(id);
        }
      }
      process.stdout.write(JSON.stringify({ keys: Object.keys(streets), houseStreets, brought: [...brought] }));
      process.exit(0);
    `;
    const raw = execFileSync(process.execPath, ['-e', extract], {
      input: out.outputFiles[0].text,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, NODE_PATH: resolve('node_modules') },
    });
    const { keys, houseStreets, brought } = JSON.parse(raw) as { keys: string[]; houseStreets: Record<string, string[]>; brought: string[] };
    const loaders = keys.map((s) => `${JSON.stringify(s)}:()=>import(${JSON.stringify(resolve('src/geometry/fronts/streets', `${fileOf[s]}.ts`))})`).join(',');
    return `export const HOUSE_STREETS=${JSON.stringify(houseStreets)};export const BROUGHT=${JSON.stringify(brought)};export const LOAD_STREET={${loaders}};`;
  };
  return {
    name: 'fronts-index',
    configureServer(server) {
      server.watcher.on('change', (file) => {
        if (!file.includes('/geometry/fronts/streets/')) return;
        cached = null;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
      });
    },
    resolveId(id) { return id === ID ? RESOLVED : undefined; },
    load(id) { return id === RESOLVED ? (cached ??= generate()) : undefined; },
  };
}

/** Changes with everything the city is built from: what browsers keep of its built shapes is then built anew, see src/geometry/store.ts. */
function build(): string {
  const hash = createHash('sha1');
  const add = (path: string) => {
    if (statSync(path).isDirectory()) for (const f of readdirSync(path).sort()) add(join(path, f));
    else hash.update(path).update(readFileSync(path));
  };
  add('src');
  add('public/fonts');
  if (existsSync('package-lock.json')) add('package-lock.json');
  // the large pictures and scans are not built into shapes
  for (const f of readdirSync('public/data').sort()) if (/\.(json|bin)$/.test(f) && statSync(join('public/data', f)).size < 18e6) add(join('public/data', f));
  return hash.digest('hex').slice(0, 12);
}

/** Covers __BUILD__ plus every file under public/data/ (including statues, scans, dom, prunksaal, sky, people, trees, large bins) so fileCache.ts never serves a stale file after any deploy. */
function filesHash(buildId: string): string {
  const hash = createHash('sha1').update(buildId);
  const chunk = Buffer.allocUnsafe(1 << 20);
  const walk = (p: string) => {
    if (statSync(p).isDirectory()) {
      for (const f of readdirSync(p).sort()) walk(join(p, f));
      return;
    }
    hash.update(p);
    const fd = openSync(p, 'r');
    try {
      let n = 0;
      while ((n = readSync(fd, chunk, 0, chunk.length, null)) > 0) hash.update(chunk.subarray(0, n));
    } finally {
      closeSync(fd);
    }
  };
  if (existsSync('public/data')) walk('public/data');
  return hash.digest('hex').slice(0, 12);
}

/** The fine shapes of the statues are published compressed: a fifth less room on the server, the same way over the line. src/geometry/statues.ts unpacks them. */
async function packStatues(out: string, shared: Record<string, string>, records: Array<{ id: string; lods: { len: number[] }[] }>) {
  const dir = join(out, 'data/statues');
  const near = new Map(records.map(r => [r.id + '.bin', r.lods[0]]));
  // Only the production loaders use aliases. Leave the source catalogue intact.
  for (const path of Object.keys(shared)) await unlink(join(out, path));
  const files = readdirSync(dir).filter(f => f.endsWith('.bin'));
  const next = async (): Promise<void> => {
    for (let f; (f = files.pop()); ) {
      const raw = await readFile(join(dir, f));
      await writeFile(join(dir, f + '.gz'), await packStatueMesh(raw, near.get(f)));
      await unlink(join(dir, f));
    }
  };
  await Promise.all([next(), next(), next(), next()]);
  for (const [file, lod] of near) {
    const alias = shared['data/statues/' + file];
    if (alias) lod.len = near.get(alias)!.len;
  }
}

/** Packs roads-detail.json into a lossless deflated binary and pre-gzips large .bin files for static hosts (GitHub Pages) that do not compress .bin responses. */
function packData(shared: Record<string, string>): Plugin {
  let out = '';
  return {
    name: 'pack-data',
    apply: 'build',
    configResolved(c) { out = c.build.outDir; },
    async closeBundle() {
      // The catalogue also holds alternatives. Keep the originals available for
      // future layouts and publish only shapes selected for the present one.
      const scans = join(out, 'data/scans');
      if (existsSync(scans)) {
        const script = buildSync({ entryPoints: ['scripts/used_scans.ts'], bundle: true, write: false, format: 'cjs', platform: 'node' });
        const used = new Set<string>(JSON.parse(execFileSync(process.execPath, ['-'], { input: script.outputFiles[0].contents, encoding: 'utf8' })));
        for (const id of used) {
          if (!existsSync(join(scans, id + '.twg')) || !existsSync(join(scans, id + '.0.pages'))) throw new Error('Missing scan ' + id);
        }
        for (const file of readdirSync(scans)) {
          const match = /^(.+?)\.(?:twg|\d+\.pages)$/.exec(file);
          if (match && !used.has(match[1])) await unlink(join(scans, file));
        }
      }
      // The map needs only the cast list. Never mix a range and a full
      // response under one HTTP cache key, even on a compressed host.
      const people = join(out, 'data/people/people.bin');
      if (existsSync(people)) {
        const raw = await readFile(people);
        await writeFile(people + '.head', raw.subarray(0, 4 + raw.readUInt32LE(0)));
        await writeFile(people + '.gz', await promisify(gzip)(raw, { level: 9 }));
        await unlink(people);
      }
      // Keep the far catalogue range-addressable. Compress independently
      // only when the transfer saving justifies opening an inflater.
      const far = join(out, 'data/statues.bin'), list = join(out, 'data/statues.json');
      if (existsSync(far) && existsSync(list)) {
        const raw = await readFile(far), records = JSON.parse(await readFile(list, 'utf8'));
        const fine = packStatues(out, shared, records);
        const blocks: Buffer[] = new Array(records.length);
        let nextIdx = 0;
        const farWorker = async (): Promise<void> => {
          for (let i; (i = nextIdx++) < records.length; ) {
            const lod = records[i].lods[1];
            const bytes = lod.len.reduce((a: number, b: number) => a + b, 0);
            const src = raw.subarray(lod.off, lod.off + bytes);
            const res = await packFarStatueMesh(src, lod);
            lod.len = res.len;
            if (res.packed) {
              if (res.bytes.length !== res.packed) throw new Error('Bad far statue block');
              inflateRawSync(res.bytes);
              lod.packed = res.packed;
            } else delete lod.packed;
            blocks[i] = Buffer.from(res.bytes.buffer, res.bytes.byteOffset, res.bytes.byteLength);
          }
        };
        await Promise.all([farWorker(), farWorker(), farWorker(), farWorker()]);
        let offset = 0;
        for (let i = 0; i < records.length; i++) {
          records[i].lods[1].off = offset;
          offset += blocks[i].length;
        }
        await writeFile(far, Buffer.concat(blocks));
        await fine;
        await writeFile(list, JSON.stringify(records));
      }
      const roadsJson = join(out, 'data/roads-detail.json');
      if (existsSync(roadsJson)) {
        const payload = encodeRoadsPayload(JSON.parse(await readFile(roadsJson, 'utf8')));
        await writeFile(join(out, 'data/roads-detail.bin'), await promisify(deflateRaw)(payload, { level: 9 }));
        await unlink(roadsJson);
      }
      const gz = promisify(gzip);
      for (const name of packedJson) {
        const path = join(out, 'data', name);
        if (!existsSync(path)) continue;
        await writeFile(path + '.gz', await gz(await readFile(path), { level: 9 }));
        await unlink(path);
      }
      // Keep the editable scene manifests as JSON, ship the same bytes compressed.
      for (const hall of ['dom', 'prunksaal']) {
        const scene = join(out, 'data', hall, 'scene.json');
        if (!existsSync(scene)) continue;
        await writeFile(join(out, 'data', hall, 'scene.bin'), await gz(await readFile(scene), { level: 9 }));
        await unlink(scene);
      }
      await Promise.all(['data/roofs.bin', 'data/terrain.bin', 'data/dogs.bin', 'data/people/shopfolk.bin', 'data/trees/trees.bin', 'data/surfaces/basis/basis_transcoder.wasm'].map(async (rel) => {
        const p = join(out, rel);
        if (!existsSync(p)) return;
        const raw = await readFile(p);
        if (raw.length >= 2 && raw[0] === 0x1f && raw[1] === 0x8b) return;
        await writeFile(p, await gz(raw, { level: 9 }));
      }));
    },
  };
}

/** Keeps large worker-only/street-only JSON tables and helpers out of the opening main bundle without duplicating source data. */
function leanBundles(): Plugin {
  const V_WIEN = '\0virtual:wien-axis', V_POND = '\0virtual:pond-axis', V_FLORA_META = '\0virtual:flora-meta';
  const V_LM_META = '\0virtual:landmarks-meta', V_LM_WALKS = '\0virtual:landmarks-walks';
  const V_PART_OF = '\0virtual:part-of', V_SHOP_GLOW = '\0virtual:shop-glow', V_STANDING_BIKES = '\0virtual:standing-bikes';
  const readJson = (rel: string) => JSON.parse(readFileSync(resolve(rel), 'utf8'));
  const stripWalks = () => {
    const dir = resolve('src/geometry/landmarks');
    const out: Array<[string, Record<string, unknown>]> = [];
    for (const f of readdirSync(dir).sort()) {
      if (!f.endsWith('.json')) continue;
      const obj = JSON.parse(readFileSync(join(dir, f), 'utf8')) as Record<string, unknown>;
      const { walks: _w, ...meta } = obj;
      out.push([f.slice(0, -5), meta]);
    }
    return `export const LANDMARK_META = ${JSON.stringify(out)};`;
  };
  const allWalks = () => {
    const dir = resolve('src/geometry/landmarks');
    const heroWalks = readJson('src/geometry/heroes/walks.json') as Record<string, unknown>;
    const list: unknown[] = [...Object.values(heroWalks)];
    for (const f of readdirSync(dir).sort()) {
      if (!f.endsWith('.json')) continue;
      const obj = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { walks?: unknown };
      if (obj.walks) list.push(obj.walks);
    }
    return `export const ALL_WALKS = ${JSON.stringify(list)};`;
  };
  return {
    name: 'lean-bundles',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === V_WIEN || source === V_POND || source === V_FLORA_META || source === V_LM_META || source === V_LM_WALKS || source === V_PART_OF || source === V_SHOP_GLOW || V_STANDING_BIKES === source) return source;
      if (!importer) return undefined;
      const imp = importer.replaceAll('\\', '/');
      if (imp.endsWith('/src/geometry/scenes/fountains.ts')) {
        if (source === '../landmarks/wienfluss/plan.json') return V_WIEN;
        if (source === '../landmarks/stadtpark-teich/plan.json') return V_POND;
      }
      if (source.endsWith('/flora/models.json') || source === './models.json') {
        if (imp.includes('/src/geometry/') && !imp.endsWith('/flora.worker.ts')) {
          const target = source === './models.json' ? imp.endsWith('/flora/load.ts') || imp.endsWith('/flora/materials.ts') : true;
          if (target) return V_FLORA_META;
        }
      }
      return undefined;
    },
    load(id) {
      if (id === V_WIEN) {
        const p = readJson('src/geometry/landmarks/wienfluss/plan.json');
        return `export const axis = ${JSON.stringify(p.axis)}; export const edge = ${JSON.stringify(p.edge)};`;
      }
      if (id === V_POND) {
        const p = readJson('src/geometry/landmarks/stadtpark-teich/plan.json');
        return `export default ${JSON.stringify({ axis: p.axis, edge: p.edge, level: p.level })};`;
      }
      if (id === V_FLORA_META) {
        const p = readJson('src/geometry/flora/models.json') as { models: Array<Record<string, unknown>>; leaves: unknown; barks: unknown };
        return `export default ${JSON.stringify({ ...p, models: p.models.map(({ branches: _b, ...rest }) => rest) })};`;
      }
      if (id === V_LM_META) return stripWalks();
      if (id === V_LM_WALKS) return allWalks();
      if (id === V_PART_OF) {
        return `import * as THREE from 'three';
export function partOf(p, w, h) {
  const [sx, sy] = [w / p.z, h / p.w];
  return new THREE.Matrix4().set(sx, 0, 0, sx * (1 - (2 * p.x + p.z) / w), 0, sy, 0, sy * (1 - (2 * p.y + p.w) / h), 0, 0, 1, 0, 0, 0, 0, 1);
}`;
      }
      if (id === V_SHOP_GLOW) {
        return `import { note } from ${JSON.stringify(resolve('src/render/recipes.ts'))};
import { mark } from ${JSON.stringify(resolve('src/render/shading.ts'))};
export function ownGlow(mat) {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\\n  totalEmissiveRadiance *= vColor;');
  };
  note(mat, 'ownGlow');
  mat.customProgramCacheKey = () => 'own-glow';
  return mat;
}
export function flapping(mat) {
  mark(mat, 'G_FLEX');
  note(mat, 'flap');
  return mat;
}`;
      }
      if (id === V_STANDING_BIKES) return 'export const standingBikes = [];';
      return undefined;
    },
    transform(code, id) {
      const p = id.replaceAll('\\', '/');
      if (p.endsWith('/src/geometry/heroes.ts')) {
        return code
          .replace(/import heroWalks from '\.\/heroes\/walks\.json';/, `import { LANDMARK_META } from ${JSON.stringify(V_LM_META)};\nimport { ALL_WALKS } from ${JSON.stringify(V_LM_WALKS)};`)
          .replace(/export const LANDMARK_FILES[^;]+;/, 'export const LANDMARK_FILES = LANDMARK_META;')
          .replace(/export const WALKS[^;]+;/, 'export const WALKS = ALL_WALKS;');
      }
      if (p.endsWith('/src/render/stage.ts')) {
        return code.replace(/import\s*\{\s*partOf\s*\}\s*from\s*'\.\/nave';/, `import { partOf } from ${JSON.stringify(V_PART_OF)};`);
      }
      if (p.endsWith('/src/geometry/parcel.ts') || p.endsWith('/src/render/samples.ts')) {
        return code.replace(/import\s*\{\s*flapping\s*,\s*ownGlow\s*\}\s*from\s*'(?:\.|\.\.\/geometry)\/shopfronts';/, `import { flapping, ownGlow } from ${JSON.stringify(V_SHOP_GLOW)};`);
      }
      if (p.endsWith('/src/geometry/inscription.ts')) {
        const atlas = readJson('src/geometry/inscription.json') as { width: number; height: number };
        return code
          .replaceAll('${atlas.width}', String(atlas.width))
          .replaceAll('${atlas.height}', String(atlas.height))
          .replace(/const cells: Record<string, number\[\]> = atlas\.cells;/, '')
          .replaceAll('cells[', '(atlas.cells as Record<string, number[]>)[')
      }
      if (p.endsWith('/src/geometry/life/traffic.ts')) {
        return code.replace(/import\s*\{\s*standingBikes\s*\}\s*from\s*'\.\.\/streetscape';/, `import { standingBikes } from ${JSON.stringify(V_STANDING_BIKES)};`);
      }
      if (p.endsWith('/src/geometry/streetscape.ts')) {
        return code.replace(/export const standingBikes[^=]+=\s*\[\];/, `import { standingBikes } from ${JSON.stringify(V_STANDING_BIKES)};\nexport { standingBikes };`);
      }
      return undefined;
    },
  };
}

export default defineConfig(({ command }) => {
  const fronts = frontsIndex();
  const lean = leanBundles();
  const shared = command === 'build' ? duplicates() : {};
  const buildId = command === 'build' ? build() : '';
  const filesId = command === 'build' ? filesHash(buildId) : '';
  return {
    base: './',
    build: { rollupOptions: { input: { city: 'index.html', demel: 'demo/demel/index.html' } } },
    plugins: [fronts, lean, packData(shared)],
    // none while developing: a worker would bring back the shapes of yesterday's code
    define: { __SHARED_FILES__: JSON.stringify(shared), __BUILD__: JSON.stringify(buildId), __FILES__: JSON.stringify(filesId) },
    // workers load the landmarks and street fronts one by one
    worker: { format: 'es', plugins: () => [fronts, lean, {
      // Vite normally drops worker entry exports. The fallback on the
      // page imports the same module by URL and needs this one export.
      name: 'builder-fallback',
      options(options) {
        if (String(options.input).endsWith('/builder.worker.ts')) options.preserveEntrySignatures = 'allow-extension';
      },
    }] },
    server: {
      port: 5173,
      open: false,
    },
  };
});

// Every landmark must survive the way from the worker that builds it to the page: geometry/parcel.ts refuses materials with patched code that
// render/recipes.ts does not know, and then the whole landmark is missing in the browser, although it can be built here (the Wien, 31 Dec 2026).
//   node scripts/check_parcels.mjs [name…]
import { readdir, readFile } from 'node:fs/promises';
import { mkdtemp } from 'node:fs/promises';
import { build } from 'esbuild';
import { fork } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mockCanvas } from './walk_models.mjs';

const root = process.cwd(), WORKERS = 3;
const HEROES = { staatsoper: 'staatsoperAndAlbertina#buildStaatsoperAndAlbertina', hofburg: 'hofburgComplex#buildHofburgComplex', neueBurg: 'neueBurg#buildNeueBurg', churches: 'viennaChurches#buildViennaChurches', iconic: 'iconicBuildings#buildIconicBuildings', inner: 'landmarksInner#buildLandmarksInner', west: 'landmarksWest#buildLandmarksWest', east: 'landmarksEast#buildLandmarksEast' };

if (process.env.PARCELS) {
  const { out, names } = JSON.parse(process.env.PARCELS);
  mockCanvas();
  globalThis.requestAnimationFrame = (fn) => setImmediate(() => fn(performance.now()));
  const { load, pack, unpack, unpackOnFoot } = await import(join(out, 'entry.js'));
  const data = JSON.parse(await readFile(join(root, 'public/data/innere-stadt.json'), 'utf8'));
  for (const name of names) {
    let error = null, meshes = 0;
    try {
      const { group } = (await load[name]())(data);
      group.traverse((o) => { if (o.isMesh) meshes++; });
      const { parcel } = pack(group);
      // pictures are not drawn here, see mockCanvas: one pixel each
      for (const t of parcel.textures) for (const [k, v] of Object.entries({ ...t, width: 1, height: 1, whole: null, data: new Uint8ClampedArray(4) })) t[k] = typeof v === 'function' ? undefined : v;
      let arrived = 0;
      const normal = unpack(structuredClone(parcel)).group.children;
      const walked = (await unpackOnFoot(structuredClone(parcel))).group.children;
      for (const [i, mesh] of normal.entries()) {
        if (mesh.isMesh) arrived++;
        const other = walked[i];
        if (mesh.name !== other.name || !mesh.matrix.equals(other.matrix) || mesh.geometry.index?.count !== other.geometry.index?.count ||
            mesh.geometry.attributes.position?.count !== other.geometry.attributes.position?.count) throw new Error(`mesh ${i} changed when handed over in slices`);
      }
      if (walked.length !== normal.length) throw new Error('different number of meshes after slicing');
      if (arrived !== meshes) error = `${meshes} meshes sent, ${arrived} arrived`;
    } catch (e) { error = String(e.stack ?? e).split('\n').slice(0, 4).join(' | '); }
    process.send({ name, meshes, error });
  }
  process.exit(0);
}

const own = (await readdir(join(root, 'src/geometry/landmarks'))).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));
const wanted = process.argv.slice(2), names = [...own, ...Object.keys(HEROES)].filter((n) => !wanted.length || wanted.includes(n));
const out = await mkdtemp(join(tmpdir(), 'parcels-'));
await build({
  stdin: { resolveDir: join(root, 'src/geometry'), sourcefile: 'entry.ts', contents: `export { pack, unpack, unpackOnFoot } from './parcel'; export const load = {${names.map((n) => `${JSON.stringify(n)}: async () => (await import(${JSON.stringify(own.includes(n) ? `./landmarks/${n}` : `./heroes/${HEROES[n].split('#')[0]}`)})).${own.includes(n) ? 'default' : HEROES[n].split('#')[1]}`).join(', ')}};` },
  bundle: true, splitting: true, format: 'esm', platform: 'node', outdir: out, entryNames: 'entry', logLevel: 'error',
});
const results = [];
await Promise.all(Array.from({ length: Math.min(WORKERS, names.length) }, (_, i) => new Promise((done) => {
  const mine = names.filter((_, k) => k % WORKERS === i);
  const child = fork(process.argv[1], [], { env: { ...process.env, PARCELS: JSON.stringify({ out, names: mine }) } });
  const got = new Set();
  child.on('message', (m) => { got.add(m.name); results.push(m); });
  child.on('exit', (code) => { for (const name of mine) if (!got.has(name)) results.push({ name, error: `the builder ended with ${code}` }); done(); });
})));
const bad = results.filter((r) => r.error);
console.log(`${results.length} landmarks, ${results.reduce((s, r) => s + (r.meshes ?? 0), 0)} meshes, ${bad.length} do not arrive`);
for (const r of bad) console.log(`  ${r.name}: ${r.error}`);
process.exit(bad.length || results.length !== names.length ? 1 : 0);

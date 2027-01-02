// node scripts/fronts/levels.mjs cache-directory [--masonry]
// Generate the individual front drawers in node for check_level_steps.mjs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
const cache = process.argv[2];
mkdirSync(cache, { recursive: true });
const filesOf = glob => Object.fromEntries(readdirSync('src/geometry/landmarks')
  .filter(f => glob === './landmarks/*.json' && f.endsWith('.json'))
  .map(f => ['./landmarks/'+f, JSON.parse(readFileSync('src/geometry/landmarks/'+f, 'utf8'))]));
const bundle = await build({ entryPoints: ['scripts/fronts/levels.ts'], bundle: true, platform: 'node', format: 'cjs',
  plugins: process.env.PROFILES || process.argv.includes('--plain') ? [{
    name: 'unprotected',
    setup(build) {
      build.onLoad({ filter: /fronts\/profiles\.json$/ }, () => ({ contents: '{}', loader: 'json' }));
    },
  }] : [],
  write: false, logLevel: 'error', define: { 'import.meta.glob': 'filesOf' } });
const api = {};
new Function('module','require','filesOf',bundle.outputFiles[0].text)(api,createRequire(import.meta.url),filesOf);
let n = 0;
const profiles = {};
for await (const { id, profile, main, fine } of api.exports.fronts(process.argv.includes('--masonry'))) {
  if (profile) profiles[id] = profile;
  const path = join(cache,String(100000 + n++));
  writeFileSync(path,main);
  writeFileSync(path+'-0',fine);
  writeFileSync(path+'.json',JSON.stringify({id,kind:'houses'}));
}
if (process.env.PROFILES) writeFileSync(join(cache,'profiles.json'), JSON.stringify(profiles));
console.log(n,'fronts');
process.exit(0);

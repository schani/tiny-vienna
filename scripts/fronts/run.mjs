// Helps to write fronts from photographs, see src/geometry/fronts/README.md:
//   node scripts/fronts/run.mjs houses "Kohlmarkt"   the houses on a street with their edges, wall tops and a place to look at them from
//   node scripts/fronts/run.mjs roofs kohlmarkt      wall tops of the roof model along every planned line, and what rises behind it
//   node scripts/fronts/run.mjs check [kohlmarkt]    mistakes in the data, triangles of every front
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const dir = mkdtempSync(join(tmpdir(), 'fronts-')), outfile = join(dir, 'tool.mjs');
let good = false;
try {
  await build({ entryPoints: ['scripts/fronts/tool.ts'], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error' });
  good = (await import(pathToFileURL(outfile))).run(...process.argv.slice(2));
} catch (e) {
  console.error(e);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
// some of the modules keep a channel open
process.exit(good ? 0 : 1);

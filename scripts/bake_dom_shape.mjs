/** Bundles bake_dom_shape.ts, which shares code with the page, and runs it; see there. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'dom-shape-'));
const outfile = join(dir, 'bake.mjs');
await build({ entryPoints: [join(here, 'bake_dom_shape.ts')], outfile, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { status } = spawnSync(process.execPath, ['--max-old-space-size=6000', outfile, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, ROOT: join(here, '..') } });
rmSync(dir, { recursive: true });
process.exit(status ?? 1);

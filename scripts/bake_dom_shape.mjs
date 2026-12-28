/** Bundles bake_dom_shape.ts, or the script named first, which share code with the page, and runs it; see there. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const [which, ...rest] = process.argv[2]?.endsWith('.ts') ? process.argv.slice(2) : ['bake_dom_shape.ts', ...process.argv.slice(2)];
const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'dom-shape-'));
const outfile = join(dir, 'bake.mjs');
await build({ entryPoints: [join(here, which)], outfile, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { status } = spawnSync(process.execPath, ['--max-old-space-size=6000', outfile, ...rest], { stdio: 'inherit', env: { ...process.env, ROOT: join(here, '..') } });
rmSync(dir, { recursive: true });
process.exit(status ?? 1);

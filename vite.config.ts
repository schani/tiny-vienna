import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';

/** Changes with everything the city is built from: what browsers keep of it is then built anew, see src/geometry/store.ts. */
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

/** The fine shapes of the statues are published compressed: a fifth less room on the server, the same way over the line. src/geometry/statues.ts unpacks them. */
function packStatues(): Plugin {
  let out = '';
  return {
    name: 'pack-statues',
    apply: 'build',
    configResolved(c) { out = c.build.outDir; },
    async closeBundle() {
      const dir = join(out, 'data/statues');
      if (!existsSync(dir)) return;
      const files = readdirSync(dir).filter((f) => f.endsWith('.bin'));
      const next = async (): Promise<void> => {
        for (let f; (f = files.pop()); ) {
          await writeFile(join(dir, `${f}.gz`), await promisify(gzip)(await readFile(join(dir, f)), { level: 9 }));
          await unlink(join(dir, f));
        }
      };
      await Promise.all([next(), next(), next(), next()]);
    },
  };
}

export default defineConfig(({ command }) => ({
  base: './',
  build: { rollupOptions: { input: { city: 'index.html', demel: 'demo/demel/index.html' } } },
  plugins: [packStatues()],
  // none while developing: a worker would bring back the shapes of yesterday's code
  define: { __BUILD__: JSON.stringify(command === 'build' ? build() : '') },
  // workers load the landmarks one by one
  worker: { format: 'es' },
  server: {
    port: 5173,
    open: false,
  },
}));

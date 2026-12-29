import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';

/** Changes with everything the city is built from: what browsers keep of it is then built anew, see src/geometry/store.ts. */
function build(): string {
  const hash = createHash('sha1');
  const add = (path: string) => {
    if (statSync(path).isDirectory()) for (const f of readdirSync(path).sort()) add(join(path, f));
    else hash.update(path).update(readFileSync(path));
  };
  add('src');
  if (existsSync('package-lock.json')) add('package-lock.json');
  // the large pictures and scans are not built into shapes
  for (const f of readdirSync('public/data').sort()) if (/\.(json|bin)$/.test(f) && statSync(join('public/data', f)).size < 18e6) add(join('public/data', f));
  return hash.digest('hex').slice(0, 12);
}

/** What the page asks for first of all, the largest first: it comes in while the program itself is still under way. */
const FIRST = ['people/people.bin', 'roads-detail.json', 'roofs.bin', 'cover.bin', 'innere-stadt.json', 'traffic.json', 'statues.json', 'shops.json', 'facades.json', 'streetscape.json', 'terrain.bin'];

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [{
    name: 'first-files',
    transformIndexHtml: () => FIRST.map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'fetch', crossorigin: 'anonymous', href: `./data/${f}` }, injectTo: 'head' as const })),
  }],
  // none while developing: a worker would bring back the shapes of yesterday's code
  define: { __BUILD__: JSON.stringify(command === 'build' ? build() : '') },
  // workers load the landmarks one by one
  worker: { format: 'es' },
  server: {
    port: 5173,
    open: false,
  },
}));

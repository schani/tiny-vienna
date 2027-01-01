// node scripts/cloud_pictures.mjs <playwright-core folder> <out folder> ["tilt=70&az=180&fov=45&sunaz=215&sunalt=55" ...]
// The clouds alone, 3 s a picture, without the city: for steps, blocks or grain in their light.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { buildSync } from 'esbuild';
const [from, out, ...given] = process.argv.slice(2), here = path.dirname(new URL(import.meta.url).pathname), views = given.length ? given : ['tilt=70&fov=45&az=180&sunaz=215&sunalt=55', 'tilt=65&fov=40&az=90&sunaz=235', 'tilt=70&fov=45&az=0&sunaz=235&sunalt=40'];
const js = buildSync({ entryPoints: [path.join(here, 'cloud_page.ts')], bundle: true, format: 'esm', write: false }).outputFiles[0].contents;
const server = http.createServer((q, a) => {
  const u = q.url.split('?')[0], f = path.join(here, '../public', path.normalize(u));
  if (u === '/') return a.writeHead(200, { 'content-type': 'text/html' }).end('<body style="margin:0"><script type=module src=a.js></script>');
  if (u === '/a.js') return a.writeHead(200, { 'content-type': 'text/javascript' }).end(js);
  if (!fs.existsSync(f)) return a.writeHead(404).end();
  a.writeHead(200); fs.createReadStream(f).pipe(a);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const b = await createRequire(path.resolve(from) + '/')('playwright-core').chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  fs.mkdirSync(out, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1100, height: 760 } });
  p.on('pageerror', (e) => console.log(e.message));
  for (const [i, v] of views.entries()) {
    await p.goto(`http://127.0.0.1:${server.address().port}/?${v}`);
    await p.waitForFunction(() => window.rounds >= 4 || window.state === 'failed', null, { timeout: 40000 });
    await p.screenshot({ path: path.join(out, `cloud-${i}.png`) });
    console.log(v, await p.evaluate(() => window.state));
  }
} finally { await b.close(); server.close(); }

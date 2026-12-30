/**
 * Builds the parts of the city that the opening view shows, once for all visitors: node scripts/bake_parts.mjs [dist] [how many at a time]
 * Opens the finished site with ?bake in a headless Chromium (CHROME, or the first one found), lets it build the parts named in
 * scripts/first_view.json and writes them to <dist>/parts, see src/geometry/shipped.ts. Without them every browser builds all by itself.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { deflateRawSync } from 'node:zlib';

const dist = resolve(process.argv[2] ?? 'dist'), AT_ONCE = Number(process.argv[3] ?? 4);
const wanted = JSON.parse(await readFile(new URL('./first_view.json', import.meta.url), 'utf8'));
const chrome = process.env.CHROME ?? ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync);
if (!chrome) throw new Error('no Chromium found, set CHROME');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer(async (req, res) => {
  const file = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  try {
    if (!file.startsWith(dist) || !(await stat(file)).isFile()) throw new Error();
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((go) => server.listen(0, '127.0.0.1', go));

const profile = await mkdtemp(join(tmpdir(), 'bake-'));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1600,1000', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const quit = async (code) => {
  const gone = new Promise((go) => browser.once('exit', go));
  browser.kill();
  await gone;
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  process.exit(code);
};
const address = await new Promise((go, fail) => {
  let said = '';
  browser.stderr.on('data', (d) => {
    said += d;
    const m = /ws:\/\/\S+/.exec(said);
    if (m) go(m[0]);
  });
  browser.once('exit', () => fail(new Error(`the browser went away: ${said.slice(-500)}`)));
});

/** the DevTools protocol, as little of it as is needed */
const pages = await (await fetch(`http://${new URL(address).host}/json/list`)).json();
const socket = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
await new Promise((go) => socket.addEventListener('open', go, { once: true }));
let count = 0;
const asked = new Map();
socket.addEventListener('message', ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) asked.get(m.id)?.(m);
  else if (m.method === 'Runtime.exceptionThrown') console.error('page:', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.error('page:', m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((go) => {
  asked.set(++count, go);
  socket.send(JSON.stringify({ id: count, method, params }));
});
const run = async (expression) => {
  const { result, error } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (error || result.exceptionDetails) throw new Error(error?.message ?? result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
};

try {
  await send('Runtime.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/?bake` });
  const started = Date.now(), since = () => `${((Date.now() - started) / 1000).toFixed(0)} s`;
  while (!(await run('!!window.__bake').catch(() => false))) {
    if (Date.now() - started > 240000) throw new Error('the page did not get ready');
    await new Promise((r) => setTimeout(r, 300));
  }
  const { build, mark, list } = await run('({ build: __bake.build, mark: __bake.mark, list: __bake.list })');
  console.log(`${since()}: the page is ready, ${wanted.length} of ${list.length} parts to build`);
  const gone = wanted.filter((id) => !list.includes(id));
  if (gone.length) console.warn('no longer in the city:', gone.join(', '));
  await rm(join(dist, 'parts'), { recursive: true, force: true });
  await mkdir(join(dist, 'parts'), { recursive: true });
  const read = async (key, part = false) => Buffer.from(await run(`__bake.read(${JSON.stringify(key)}, ${part})`), 'base64');
  /** names of the pictures in the crate of a part, see src/render/crate.ts */
  const picturesOf = (crate) => {
    const [, text] = JSON.parse(crate.subarray(8, 8 + crate.readUInt32LE(0)).toString());
    return JSON.parse(text).parcel.textures.filter((t) => t.mark).map((t) => `${t.whole ? 'small' : 'picture'} ${t.mark}`);
  };
  const done = new Map(), queue = wanted.filter((id) => list.includes(id));
  const order = [...queue];
  const lane = async () => {
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
      const from = Date.now(), left = await run(`__bake.make(${JSON.stringify(id)})`);
      const took = (Date.now() - from) / 1000;
      if (left.length) throw new Error(`the storage is full: ${left.length} pieces of ${id}`);
      const crates = [[id, await read(id, true)]];
      for (const name of new Set(picturesOf(crates[0][1]))) crates.push([name, await read(name)]);
      const head = Buffer.from(JSON.stringify(crates.map(([name, b]) => [name, b.length]))), length = Buffer.alloc(4);
      length.writeUInt32LE(head.length);
      const raw = Buffer.concat([length, head, ...crates.map(([, b]) => b)]), packed = deflateRawSync(raw, { level: 9 });
      const file = `${createHash('sha1').update(packed).digest('hex').slice(0, 12)}.bin`;
      await writeFile(join(dist, 'parts', file), packed);
      done.set(id, [id, file, packed.length, +took.toFixed(2)]);
      if (process.env.RAW) await writeFile(join(process.env.RAW, `${id.replaceAll('/', '_')}.raw`), raw);
      console.log(`${since()}: ${id}  ${(raw.length / 1e6).toFixed(1)} MB, packed ${(packed.length / 1e6).toFixed(1)}, built in ${took.toFixed(1)} s`);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, lane));
  const parts = order.map((id) => done.get(id));
  await writeFile(join(dist, 'parts', 'index.json'), JSON.stringify({ build, mark, parts }));
  console.log(`${since()}: ${parts.length} parts, ${(parts.reduce((s, p) => s + p[2], 0) / 1e6).toFixed(1)} MB`);
  await quit(0);
} catch (e) {
  console.error(e);
  await quit(1);
}

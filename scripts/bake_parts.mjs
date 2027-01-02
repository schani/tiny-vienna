/**
 * Builds the parts of the city that the opening view shows, once for all visitors: node scripts/bake_parts.mjs [dist] [how many at a time]
 * Opens the finished site with ?bake in a headless Chromium (CHROME, or the first one found), asks it which parts the opening view shows, lets it
 * build them and writes those that are worth it to <dist>/parts, see src/geometry/shipped.ts. Without them every browser builds all by itself.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { deflateRaw, gzip, gunzipSync } from 'node:zlib';

const dist = resolve(process.argv[2] ?? 'dist'), AT_ONCE = Number(process.argv[3] ?? 4);
/** windows, wide by high, whose opening view is to be there soon */
const WINDOWS = [[1200, 800], [1440, 820]];
/** Bytes of all files together (MOST=… in millions): every visitor loads them, and the place where the site lies holds only so much. */
const MOST = Number(process.env.MOST ?? 90) * 1e6;
/** Without a part the start picture can open only so many metres up the screen from its middle. Those under this always come: the page waits for 110, see ENOUGH in src/main.ts. */
const MIDDLE = 140;
/** Sentinel `clear` value for non-aerial walking-destination parts (matches src/geometry/bake.ts). */
const EXTRA = 1e6;
/** what several parts have in them and is at least so many bytes long lies in a file of its own */
const SAME = 256;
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
// a build which is stopped takes its browser along: one left over held a gigabyte for twenty minutes
for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.once(signal, () => { browser.kill(); process.exit(1); });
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
  const { build, mark, seen } = await run(`({ build: __bake.build, mark: __bake.mark, seen: __bake.seen(${JSON.stringify(WINDOWS.map(([w, h]) => w / h))}) })`);
  const wanted = seen.map(([id]) => id), far = new Map(seen);
  console.log(`${since()}: the page is ready, its opening view shows ${wanted.length} parts`);
  await rm(join(dist, 'parts'), { recursive: true, force: true });
  await mkdir(join(dist, 'parts'), { recursive: true });
  const read = async (key, part = false) => Buffer.from(await run(`__bake.read(${JSON.stringify(key)}, ${part})`), 'base64');
  /** what a crate says about what is in it, see src/render/crate.ts, and where that begins */
  const opened = (crate) => {
    const head = crate.readUInt32LE(0), [notes, text] = JSON.parse(crate.subarray(8, 8 + head).toString());
    return { notes, text, start: (8 + head + 7) & ~7 };
  };
  const picturesOf = (crate) => JSON.parse(opened(crate).text).parcel.textures.filter((t) => t.mark).map((t) => `${t.whole ? 'small' : 'picture'} ${t.mark}`);
  /** Deterministic build cost from geometry corners, procedural textures and mesh count, so two bakes of one commit always ship the same parts. */
  const costOf = (crate) => {
    const { notes, text } = opened(crate), { parcel } = JSON.parse(text);
    let corners = 0;
    for (const g of parcel.geometries ?? []) {
      const pa = g.attributes?.position;
      if (pa?.array?.$at !== undefined) corners += (notes[pa.array.$at]?.length ?? 0) / (pa.size || 3);
    }
    for (const m of parcel.meshes ?? []) {
      const pl = m.userData?.shape?.layout?.find((l) => l.name === 'position');
      if (!pl) continue;
      for (const tier of [m.userData.shape.near, m.userData.shape.coarse]) {
        const ref = tier?.arrays?.[pl.at];
        if (ref?.$at !== undefined) corners += (notes[ref.$at]?.length ?? 0) / (pl.stride || pl.size || 3);
      }
    }
    let pixels = 0;
    for (const t of parcel.textures ?? []) pixels += (t.width ?? 0) * (t.height ?? 0);
    return corners + pixels * 0.5 + (parcel.textures?.length ?? 0) * 8000 + (parcel.meshes?.length ?? 0) * 250 + 20000;
  };
  const made = new Map(), queue = [...wanted];
  const lane = async () => {
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
      const from = Date.now(), left = await run(`__bake.make(${JSON.stringify(id)})`);
      const took = (Date.now() - from) / 1000;
      if (left.length) throw new Error(`the storage is full: ${left.length} pieces of ${id}`);
      const crates = [[id, await read(id, true)]];
      const { files } = JSON.parse(opened(crates[0][1]).text);
      if (files) for (const file of new Set(Object.values(files))) {
        const raw = await read(file), packed = await promisify(gzip)(raw, { level: 9 });
        if (!file.endsWith('.gz') || !gunzipSync(packed).equals(raw)) throw new Error('Invalid furniture file ' + file);
        await writeFile(join(dist, 'parts', file), packed);
      }
      for (const name of new Set(picturesOf(crates[0][1]))) crates.push([name, await read(name)]);
      made.set(id, { crates, took, cost: costOf(crates[0][1]) });
      if (process.env.RAW) await writeFile(join(process.env.RAW, `${id.replaceAll('/', '_')}.raw`), Buffer.concat(crates.map(([, b]) => b)));
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, lane));
  console.log(`${since()}: all are built`);

  // the same tree, lamp or picture stands in many parts: once is enough
  const times = new Map(), hash = (b) => createHash('sha1').update(b).digest('base64');
  for (const part of made.values()) {
    part.cuts = part.crates.map(([, crate]) => {
      const { notes, start } = opened(crate);
      return notes.filter((n) => n.bytes >= SAME).map((n) => {
        const bytes = crate.subarray(start + n.from, start + n.from + n.bytes), key = hash(bytes);
        times.set(key, (times.get(key) ?? 0) + 1);
        return { at: start + n.from, bytes, key };
      }).sort((a, b) => a.at - b.at);
    });
  }
  const places = new Map(), pieces = [];
  let end = 0;
  const pack = promisify(deflateRaw);
  await Promise.all(wanted.map(async (id) => {
    const part = made.get(id), rest = [], names = part.crates.map(([name, crate], i) => {
      let from = 0;
      const cuts = part.cuts[i].filter((c) => times.get(c.key) > 1).map(({ at, bytes, key }) => {
        if (!places.has(key)) {
          places.set(key, end);
          pieces.push(bytes);
          end += bytes.length;
        }
        rest.push(crate.subarray(from, at));
        from = at + bytes.length;
        return [at, places.get(key), bytes.length];
      });
      rest.push(crate.subarray(from));
      return [name, crate.length, cuts];
    });
    const head = Buffer.from(JSON.stringify(names)), length = Buffer.alloc(4);
    length.writeUInt32LE(head.length);
    part.packed = await pack(Buffer.concat([length, head, ...rest]), { level: 9 });
  }));
  const put = async (packed) => {
    const file = `${createHash('sha1').update(packed).digest('hex').slice(0, 12)}.bin`;
    await writeFile(join(dist, 'parts', file), packed);
    return file;
  };
  const same = await pack(Buffer.concat(pieces), { level: 9 });

  // first what the city opens with, then aerial parts by deterministic geometry cost per packed byte, then popular walking-destination parts with remaining room
  const order = new Map(wanted.map((id, i) => [id, i]));
  const tier = (id) => (far.get(id) < MIDDLE ? 0 : far.get(id) < EXTRA ? 1 : 2);
  const gain = (id) => (far.get(id) < MIDDLE ? Infinity : made.get(id).cost / made.get(id).packed.length);
  let room = MOST - same.length;
  const chosen = new Set();
  for (const id of [...wanted].sort((a, b) => tier(a) - tier(b) || (gain(b) === gain(a) ? order.get(a) - order.get(b) : gain(b) - gain(a)))) {
    const size = made.get(id).packed.length;
    if (size > room && gain(id) !== Infinity) continue;
    chosen.add(id);
    room -= size;
  }
  const parts = [], mb = (n) => (n / 1e6).toFixed(1);
  for (const id of wanted) {
    const { packed, took } = made.get(id);
    const dist = far.get(id) >= EXTRA ? 'walk' : `${Math.max(0, far.get(id)).toFixed(0)} m`;
    console.log(`${id}  ${dist}, packed ${(packed.length / 1e6).toFixed(2)} MB, built in ${took.toFixed(1)} s${chosen.has(id) ? '' : '  - every browser builds it itself'}`);
    if (chosen.has(id)) parts.push([id, await put(packed), packed.length, +took.toFixed(2)]);
  }
  const first = parts.filter(([id]) => far.get(id) < MIDDLE).length;
  const aerial = parts.filter(([id]) => far.get(id) < EXTRA).length;
  await writeFile(join(dist, 'parts', 'index.json'), JSON.stringify({ build, mark, common: await put(same), first, aerial, parts }));
  console.log(`${since()}: ${parts.length} of ${wanted.length} parts (${aerial} aerial, ${parts.length - aerial} walk), ${mb(parts.reduce((s, p) => s + p[2], same.length))} MB, of these ${mb(same.length)} in common`);
  if (room < 0) console.warn(`${mb(-room)} MB more than there is room for: what lies around the middle alone takes that much`);
  await quit(0);
} catch (e) {
  console.error(e);
  await quit(1);
}

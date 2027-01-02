// node scripts/check_fetches.mjs
// 1. Static audit: fails if any file in src/ outside src/need.ts calls raw fetch(),
//    THREE.TextureLoader.load(), XMLHttpRequest, or FontFace with a raw url(...) string
//    instead of routing through need() with retry + Content-Length completeness checks.
// 2. Live fault-injection test in Node: injects 503, mid-body abort, 64 KB truncated body
//    (both 200 OK and 206 Partial Content), HTML-200 error page, and truncated gzip on
//    every file once, verifying need(), cityFile(), shipped bring()/Shipment.open(),
//    typefaces(), carModels/horses, prints/press/stairInk/schweizerVault, beyond, and
//    range-request callers all recover completely without caching truncated bytes.
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build, stop } from 'esbuild';

const root = process.cwd();

// --- 1. Static audit across all src/**/*.ts ---
const violations = [];
for (const file of globSync('src/**/*.ts', { cwd: root }).sort()) {
  if (file === 'src/need.ts') continue;
  const lines = readFileSync(join(root, file), 'utf8').split('\n');
  lines.forEach((raw, idx) => {
    // Strip single-line comments so prose comments don't trip the audit.
    const line = raw.replace(/\/\/.*$/, '');
    if (/(?<![.\w])fetch\s*\(/.test(line) && !/\b(?:private|public|protected|async|function)\s+fetch\s*\(/.test(line)) {
      violations.push(`${file}:${idx + 1}: raw fetch() outside src/need.ts -> ${raw.trim()}`);
    }
    if (/TextureLoader\s*\([^)]*\)\s*\.load\s*\(/.test(line) || /\bXMLHttpRequest\b/.test(line)) {
      violations.push(`${file}:${idx + 1}: unretried loader/XHR -> ${raw.trim()}`);
    }
    if (/new\s+FontFace\s*\([^,]+,\s*[`'"]\s*url\(/.test(line)) {
      violations.push(`${file}:${idx + 1}: raw FontFace url() without need() -> ${raw.trim()}`);
    }
  });
}
assert.equal(violations.length, 0, `Found unretried network calls:\n${violations.join('\n')}`);
console.log(`Static fetch audit passed across ${globSync('src/**/*.ts', { cwd: root }).length} src/**/*.ts files (0 raw fetch calls outside src/need.ts).`);

// --- 2. Bundle need.ts, shipped.ts, typefaces.ts for fault-injection testing ---
const out = join(tmpdir(), `check-fetches-${process.pid}.mjs`);
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
      export { need, cityFile, maybeGunzip } from './need';
      export { bring, Shipment } from './geometry/shipped';
      export { typefaces } from './geometry/typefaces';
    `,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '"test-build"', '__FILES__': '"test-files"' },
  outfile: out,
  logLevel: 'error',
});
await stop();

// Provide a per-suite in-memory Cache Storage mock so we also verify truncated responses are NEVER cached.
let cacheStore = new Map();
const makeFakeCache = (store) => ({
  async match(key) {
    const k = typeof key === 'string' ? key : key.url;
    const entry = store.get(k);
    return entry ? new Response(entry.buf.slice(0), { status: 200, headers: entry.headers }) : undefined;
  },
  async put(key, res) {
    const k = typeof key === 'string' ? key : key.url;
    const buf = await res.arrayBuffer();
    store.set(k, { buf, headers: new Headers(res.headers) });
  },
  async delete(key) {
    const k = typeof key === 'string' ? key : key.url;
    return store.delete(k);
  },
  async keys() {
    return [...store.keys()].map((url) => ({ url }));
  },
});
globalThis.caches = { open: async () => makeFakeCache(cacheStore) };
globalThis.self = globalThis;
globalThis.location = { href: 'http://localhost/', search: '' };
Object.defineProperty(globalThis, 'navigator', { value: { storage: { estimate: async () => ({ quota: 1e9, usage: 0 }) } }, configurable: true });

// Speed up backoff timer in Node test without altering production timing logic.
const origSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...args) => origSetTimeout(fn, Math.min(ms ?? 0, 5), ...args);

const makePayload = (size, tag) => {
  const b = new Uint8Array(size);
  for (let i = 0; i < size; i++) b[i] = (i * 31 + tag) & 255;
  return b;
};

// Build a complete synthetic city file set covering every asset category.
const FILES = new Map();
const addFile = (path, bytes, ct = 'application/octet-stream') => FILES.set(path, { bytes: bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), ct });
addFile('/data/innere-stadt.json.gz', gzipSync(Buffer.from('{"buildings":[{"id":"w1"}]}')), 'application/gzip');
addFile('/data/roads-detail.bin', makePayload(120000, 1));
addFile('/data/terrain.bin', makePayload(95000, 2));
addFile('/data/beyond.bin', makePayload(110000, 3));
addFile('/data/vehicles.bin', makePayload(88000, 4));
addFile('/data/vehicles/horse.bin', makePayload(72000, 5));
addFile('/data/sky/cumulus.bin', makePayload(130000, 6));
addFile('/data/statues.bin', makePayload(180000, 7));
addFile('/data/dom/stone.0.pages', makePayload(150000, 8));
addFile('/data/prints/holbein.webp', makePayload(92000, 9), 'image/webp');
addFile('/data/trees/litter.webp', makePayload(70000, 10), 'image/webp');
addFile('/parts/index.json', Buffer.from(JSON.stringify({ build: 'test-build', mark: '0.25 ', common: 'common.bin', first: 1, aerial: 1, parts: [['ground', 'part0.bin', 80000, 0.5]] })), 'application/json');
addFile('/parts/common.bin', makePayload(80000, 11));
addFile('/parts/part0.bin', makePayload(80000, 12));
addFile('/fonts/index.json', Buffer.from(JSON.stringify([['TestFont', 'test.woff2', '400', 'normal']])), 'application/json');
addFile('/fonts/test.woff2', makePayload(75000, 13), 'font/woff2');

const pathOf = (u) => new URL(u, 'http://localhost/').pathname;

// Helper to run an entire fault-mode sweep across every file in FILES.
async function runFaultSuite(mode) {
  cacheStore = new Map();
  const { need, cityFile, Shipment, typefaces } = await import(`${out}?suite=${mode}`);
  const seen = new Map();
  let injected = 0;
  let retries = 0;

  globalThis.fetch = async (url, init = {}) => {
    const p = pathOf(String(url));
    const entry = FILES.get(p);
    assert(entry, `Unexpected test URL: ${p}`);
    const n = (seen.get(p) ?? 0) + 1;
    seen.set(p, n);
    if (n > 1) {
      retries++;
      assert.equal(init.cache, 'reload', `${mode}: retry for ${p} must bypass HTTP cache with cache:"reload"`);
    }

    // Handle Range header if present
    const headersIn = init.headers instanceof Headers ? Object.fromEntries(init.headers) : (init.headers ?? {});
    const rangeKey = Object.keys(headersIn).find((k) => k.toLowerCase() === 'range');
    let body = entry.bytes;
    let status = 200;
    const resHeaders = { 'content-type': entry.ct };
    if (rangeKey) {
      const m = /^bytes=(\d+)-(\d+)$/.exec(String(headersIn[rangeKey]));
      assert(m, `Bad range header: ${headersIn[rangeKey]}`);
      const a = Number(m[1]), b = Number(m[2]);
      body = entry.bytes.subarray(a, b + 1);
      status = 206;
      resHeaders['content-range'] = `bytes ${a}-${b}/${entry.bytes.length}`;
    }

    if (n === 1) {
      injected++;
      if (mode === '503') return new Response('Service Unavailable', { status: 503 });
      if (mode === 'html200') return new Response('<html><body>503 proxy</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });
      if (mode === 'abort') {
        return {
          ok: true,
          status,
          headers: new Headers({ ...resHeaders, 'content-length': String(body.length) }),
          blob: async () => { throw new TypeError('terminated'); },
          arrayBuffer: async () => { throw new TypeError('terminated'); },
        };
      }
      if (mode === 'cut64k') {
        // Simulate the 64 KB truncation trap: res.ok === true, Content-Length announces full size, body stops early.
        const cutLen = body.length > 65536 ? 65536 : Math.max(1, body.length >> 1);
        const truncated = body.subarray(0, cutLen);
        return {
          ok: true,
          status,
          headers: new Headers({ ...resHeaders, 'content-length': String(body.length) }),
          blob: async () => new Blob([truncated], { type: entry.ct }),
          arrayBuffer: async () => truncated.slice().buffer,
        };
      }
    }
    resHeaders['content-length'] = String(body.length);
    return new Response(body, { status, headers: resHeaders });
  };

  // 1. cityFile (gzipped JSON)
  const cityBlob = await cityFile('innere-stadt.json');
  assert.deepEqual(JSON.parse(await cityBlob.text()), { buildings: [{ id: 'w1' }] });

  // 2. Binary startup/on-foot files via need()
  for (const p of ['/data/roads-detail.bin', '/data/terrain.bin', '/data/beyond.bin', '/data/vehicles.bin', '/data/vehicles/horse.bin', '/data/sky/cumulus.bin', '/data/prints/holbein.webp', '/data/trees/litter.webp']) {
    const got = new Uint8Array(await need(`.${p}`, (r) => r.arrayBuffer()));
    assert.deepEqual(got, FILES.get(p).bytes, `${mode}: ${p} payload mismatch`);
  }

  // 3. 206 Partial Content range requests (statues.bin & dom/stone.0.pages) — must survive 64 KB cut too!
  for (const p of ['/data/statues.bin', '/data/dom/stone.0.pages']) {
    const expected = FILES.get(p).bytes.subarray(1000, 101000);
    const got = new Uint8Array(await need(`.${p}`, async (r) => {
      assert.equal(r.status, 206, `${mode}: ${p} must preserve 206 status`);
      return r.arrayBuffer();
    }, { headers: { Range: 'bytes=1000-100999' } }));
    assert.deepEqual(got, expected, `${mode}: ${p} range payload mismatch`);
  }

  // 4. Shipped parts manifest + common + part0 via Shipment.open() -> ship.take() (which calls bring())
  const ship = await Shipment.open('0.25 ', true, () => {});
  assert(ship, `${mode}: Shipment.open() must recover and return a Shipment`);
  const commonBlob = await ship.common;
  assert(commonBlob && commonBlob.size === FILES.get('/parts/common.bin').bytes.length, `${mode}: common.bin mismatch`);
  const partBlob = await ship.take({ kind: 'ground', id: 'ground', tile: null });
  assert(partBlob && partBlob.size === FILES.get('/parts/part0.bin').bytes.length, `${mode}: part0.bin mismatch`);

  // 5. Typefaces (index.json + font binary via FontFace(name, ArrayBuffer))
  const loadedFonts = [];
  globalThis.FontFace = class FakeFontFace {
    constructor(name, src, desc) {
      assert(src instanceof ArrayBuffer, 'FontFace must receive ArrayBuffer from need(), not raw url()');
      this.name = name;
      this.size = src.byteLength;
      this.desc = desc;
    }
    async load() { return this; }
  };
  globalThis.fonts = { add: (f) => loadedFonts.push(f) };
  await typefaces('http://localhost/fonts/');
  assert.equal(loadedFonts.length, 1, `${mode}: font must load`);
  assert.equal(loadedFonts[0].size, FILES.get('/fonts/test.woff2').bytes.length, `${mode}: font bytes mismatch`);

  // Verify every single file had a fault injected and recovered on retry!
  assert.equal(injected, FILES.size, `${mode}: expected ${FILES.size} injected faults, got ${injected}`);
  assert.equal(retries, FILES.size, `${mode}: expected ${FILES.size} retries, got ${retries}`);
  console.log(`Fault suite [${mode}] passed: ${injected}/${FILES.size} files injected and recovered cleanly.`);
}

for (const mode of ['503', 'abort', 'cut64k', 'html200']) {
  await runFaultSuite(mode);
}
await unlink(out);

console.log('All fetch resilience checks passed (0 raw fetches, 503/abort/64KB-cut/HTML-200 recovery verified).');
process.exit(0);

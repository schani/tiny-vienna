// node scripts/check_ranges.mjs
// Whoever asks for a part of a file and later for the whole of it must not let the browser keep the part: Chrome then answers
// with the part alone when the server packs the file (GitHub Pages). On 1 Jan 2027 nobody on the live page had a face because of it.
// First the sources, then need() itself with an answer that is cut short.
import { build } from 'esbuild';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';

const files = (dir) => readdirSync(dir).flatMap((n) => { const p = `${dir}/${n}`; return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : []; });
let parts = 0;
for (const p of files('src')) for (const [at] of readFileSync(p, 'utf8').matchAll(/headers: \{ [Rr]ange: [^\n]*/g)) {
  parts++;
  // these two only ever ask for parts; whole files they get only from servers that know no parts
  if (/render\/pages\.worker|geometry\/statues/.test(p)) continue;
  assert.match(at, /cache: 'no-store'/, `${p}: a part that is kept`);
}
assert(parts >= 3);

const code = await build({ entryPoints: ['src/need.ts'], bundle: true, write: false, platform: 'node', format: 'esm', define: { __BUILD__: '"check"', __FILES__: '"check"' } });
const kept = new Map(), asked = [];
globalThis.caches = { open: async () => ({ match: async () => undefined, put: async (k, v) => void kept.set(String(k.url ?? k), v), delete: async () => true, keys: async () => [] }), keys: async () => [], delete: async () => true };
globalThis.location ??= new URL('https://example.test/');
globalThis.fetch = async (url, init) => {
  asked.push(init?.cache);
  return new Response(new Uint8Array(init?.cache === 'reload' ? 100 : 10), { status: 200, headers: { 'content-length': '100' } });
};
const { need } = await import('data:text/javascript;base64,' + Buffer.from(code.outputFiles[0].contents).toString('base64'));
const got = await need('https://example.test/people.bin', (r) => r.arrayBuffer());
console.log({ parts, asked, bytes: got.byteLength });
assert.equal(got.byteLength, 100);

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

// Optional post-build check. Verify every offset, including tiny shapes left
// raw and empty far levels. Compressed and raw blocks may share one request.
if (process.argv[2]) {
  const { gunzipSync, inflateRawSync } = await import('node:zlib');
  const dist = name => readFileSync(process.argv[2] + '/data/' + name);
  const source = name => readFileSync('public/data/' + name);
  const cast = source('people/people.bin');
  assert(gunzipSync(dist('people/people.bin.gz')).equals(cast));
  assert(dist('people/people.bin.head').equals(cast.subarray(0, 4 + cast.readUInt32LE(0))));
  assert(dist('people/shopfolk.bin').equals(source('people/shopfolk.bin')));
  const far = dist('statues.bin'), was = source('statues.bin');
  const records = JSON.parse(gunzipSync(dist('statues.json.gz')));
  const original = JSON.parse(source('statues.json'));
  assert.equal(records.length, original.length);
  const { MeshoptDecoder } = await import('meshoptimizer/decoder');
  const { statueBytes } = await import('../src/geometry/statueBytes.ts');
  const { meshHash } = await import('./check_statue_mesh.mjs');
  await MeshoptDecoder.ready;
  let end = 0, packed = 0;
  for (const [i, { id, lods: [, l] }] of records.entries()) {
    const old = original[i].lods[1], n = old.len.reduce((a, b) => a + b, 0);
    const cur = l.len.reduce((a, b) => a + b, 0);
    assert.equal(original[i].id, id);
    assert.equal(l.off, end);
    end += l.packed ?? cur;
    const block = far.subarray(l.off, end);
    if (l.packed) packed++;
    const raw = l.packed ? inflateRawSync(block) : block;
    const orig = was.subarray(old.off, old.off + n);
    if (raw.length && raw[0] === 2) {
      assert.equal(raw.length, cur, id);
      assert.equal(meshHash(statueBytes(raw, l), l), meshHash(statueBytes(orig, old), old), id);
    } else {
      assert.deepEqual(l.len, old.len);
      assert(raw.equals(orig), id);
    }
  }
  assert.equal(end, far.length);
  console.log({ statues: records.length, packed, saved: was.length - far.length });
}

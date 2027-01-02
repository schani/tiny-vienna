// node scripts/check_baked_shops.mjs [slug ...]
// Check every registered capture. Apply the 6 MB delivery budget to the selected additions.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';

// Exercise the actual room loader against a static host and against a
// Content-Encoding response after the browser has already decoded it.
const result = await build({
  stdin: { contents: "export { roomData } from './src/render/interiors';", resolveDir: process.cwd() },
  bundle: true, format: 'esm', platform: 'node', write: false,
});
const { roomData } = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'));
async function checkData(file, length) {
  const gzip = readFileSync(file);
  const plain = gunzipSync(gzip);
  assert.equal(plain.length, length, file);
  for (const body of [gzip, plain]) {
    const bytes = await roomData(new Response(body), length);
    assert(plain.equals(bytes), file);
  }
}
await assert.rejects(roomData(new Response(new Uint8Array(10)), 12), /Incomplete room data/);

const rooms = JSON.parse(readFileSync('src/geometry/interiors.json', 'utf8'));
const selected = new Set(process.argv.slice(2));
const base = 'public/data/interiors/';
const slugs = rooms.map((room) => room.slug);
assert.deepEqual(slugs.slice().sort(), readdirSync(base).sort());
let total = 0;
for (const room of rooms) {
  const { slug, nx, nz, w, h, projection, fine } = room;
  assert(Math.abs(Math.hypot(nx, nz) - 1) < 1e-6, slug);
  assert(Math.abs(projection[0] / w - projection[1] / h) < 1e-6, slug);
  assert(fine && room.close, slug + ' missing near capture');
  const root = base + slug + '/';
  for (const dir of ['', 'detail/']) {
    const range = root + dir + 'range.gz';
    await checkData(range, 1920 * (dir ? 4800 : 1296));
    if (dir && room.cards) await checkData(root + dir + 'cards.gz', 1920 * 96 + 1152);
    for (const light of ['day', 'lamp']) {
      for (const tile of dir ? [0, 1, 2, 3] : ['']) {
        const file = root + dir + light + tile + '.ktx2';
        const bytes = readFileSync(file);
        assert.equal(bytes.toString('hex', 0, 12), 'ab4b5458203230bb0d0a1a0a', file);
        assert.equal(bytes.readUInt32LE(20), 1920, file);
        assert.equal(bytes.readUInt32LE(24), 1200, file);
      }
    }
  }
  if (selected.delete(slug)) {
    const bytes = readdirSync(root, { recursive: true }).reduce((sum, path) => {
      const f = statSync(root + path);
      return sum + (f.isFile() ? f.size : 0);
    }, 0);
    console.log(slug, bytes);
    assert(bytes <= 6_000_000, slug + ' exceeds 6 MB');
    total += bytes;
  }
}
assert.equal(selected.size, 0, 'Missing ' + [...selected].join(', '));
console.log(rooms.length, 'captures checked, selected bytes', total);

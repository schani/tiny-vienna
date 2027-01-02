// node scripts/check_baked_shops.mjs [slug ...]
// Check every registered capture. Apply the 6 MB delivery budget to the selected additions.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';

execFileSync(process.execPath, ['scripts/check_room_prints.mjs', '--check'], {stdio: 'inherit'});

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
  if (file.endsWith('/signs.gz')) {
    // Four manually interpolated neighbours must stay inside 4 x 94 rows.
    // Neither the camera guard rows nor a previous resident may supply ink.
    const planes = new Float32Array(plain.buffer, plain.byteOffset, 288);
    assert(planes.every(Number.isFinite) && planes[7] > 0, file);
    for (let k = 0; k < 288 && planes[k + 7] > 0; k += 24) {
      const x = planes[k + 3], y = planes[k + 12], w = planes[k + 13], h = planes[k + 14];
      assert([x, y, w, h].every(Number.isInteger), file);
      assert(x >= 1 && y >= 1 && w > 0 && h > 0 && x + w < 1920 && y + h < 4 * 94, file);
      assert(planes[k + 11] > 0 && Math.abs(planes[k + 19]) > 0 && planes[k + 23] > 0, file);
    }
  }
  for (const body of [gzip, plain]) {
    const bytes = await roomData(new Response(body), length);
    assert(plain.equals(bytes), file);
  }
}
function checkLosslessWebp(file, width, height) {
  const b = readFileSync(file);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', file);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP', file);
  let pos = 12, sawVp8l = false;
  while (pos + 8 <= b.length) {
    const cc = b.toString('ascii', pos, pos + 4);
    const sz = b.readUInt32LE(pos + 4);
    assert(!['ICCP', 'EXIF', 'XMP ', 'VP8 '].includes(cc), file + ' unexpected chunk ' + cc);
    if (cc === 'VP8L') {
      assert.equal(b[pos + 8], 0x2f, file);
      const bits = b.readUInt32LE(pos + 9);
      assert.equal((bits & 0x3fff) + 1, width, file + ' width');
      assert.equal(((bits >> 14) & 0x3fff) + 1, height, file + ' height');
      sawVp8l = true;
    }
    pos += 8 + sz + (sz & 1);
  }
  assert(sawVp8l, file + ' missing VP8L');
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
  assert(Boolean(fine) !== Boolean(room.display) && room.close, slug + ' missing near capture');
  assert(!(room.signs && room.cards), slug);
  const root = base + slug + '/';
  if (room.display) {
    assert(!room.signs && !room.cards && !existsSync(root+'detail'), slug);
    execFileSync(process.execPath,['scripts/pack_shop_display.mjs',slug,'--check'], {stdio:'inherit'});
  }
  for (const dir of ['', room.display ? 'display/' : 'detail/']) {
    if (room.depthWebp) {
      if (dir === 'detail/') {
        for (const tile of [0, 1, 2, 3]) checkLosslessWebp(root + dir + 'range' + tile + '.webp', 1920, 1200);
      } else {
        checkLosslessWebp(root + dir + 'range.webp', 1920, 1296);
      }
    } else {
      assert(existsSync(root + dir + 'range.gz'), root + dir + 'range.gz missing');
      await checkData(root + dir + 'range.gz', 1920 * (dir ? 4800 : 1296));
    }
    if (dir && room.signs) await checkData(root + dir + 'signs.gz', 1920 * 94 * 4 + 1152);
    if (dir && room.cards) await checkData(root + dir + 'cards.gz', 1920 * 96 + 1152);
    for (const light of dir==='display/' ? ['day','lamp','paper'] : ['day', 'lamp']) {
      for (const tile of dir==='detail/' ? [0, 1, 2, 3] : ['']) {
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

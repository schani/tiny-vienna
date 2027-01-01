/** Run after vite build. Check both halls, including the indexed picture corners and every referenced scan. */
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist';
for (const hall of ['dom', 'prunksaal']) {
  const dir = join('data', hall);
  const source = readFileSync(join('public', dir, 'scene.json'));
  const packed = readFileSync(join(dist, dir, 'scene.bin'));
  assert.ok(gunzipSync(packed).equals(source), hall + ' scene changed in the build');
  const { pictures, indices, figures } = JSON.parse(source);
  assert.equal(pictures.length % 10, 0);
  assert.ok(pictures.every(Number.isFinite));
  const count = pictures.length / 10;
  if (indices) assert.ok(indices.every(i => Number.isInteger(i) && i >= 0 && i < count));
  assert.equal((indices?.length ?? count) % 3, 0);
  if (hall === 'prunksaal') {
    const scans = new Set(figures.map(f => f.id.replace(/~$/, '')));
    for (const scan of scans) for (const ext of ['twg', '0.pages']) {
      assert.ok(statSync(join(dist, 'data/scans', scan + '.' + ext)).size);
    }
    assert.ok(pictures.some((u, i) => i % 10 === 6 && u > 1 && u < 2), 'no exhibit print');
    assert.ok(statSync(join(dist, dir, 'print.webp')).size);
  }
  console.log(hall, source.length, 'bytes identical after unpacking', packed.length, 'bytes,', figures.length, 'figures');
}

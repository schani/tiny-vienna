// node scripts/check_city_files.mjs dist — verify the files workers receive and every credited card.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { duplicates } from './duplicates.mjs';
import { packedJson } from '../src/cityFiles.ts';

const dist = process.argv[2] ?? 'dist';
for (const name of packedJson) {
  const src = readFileSync(join('public/data', name));
  const file = join(dist, 'data', name);
  assert(!existsSync(file), 'uncompressed copy of ' + name);
  const got = gunzipSync(readFileSync(file + '.gz'));
  // The build writes the far shapes anew (statues.bin), so their places in it differ; everything else may not.
  if (name === 'statues.json') assert.deepEqual(...[got, src].map(b => JSON.parse(b).map(({ lods, ...rest }) => ({ ...rest, lods: lods?.length }))), 'changed ' + name);
  else assert(got.equals(src), 'changed ' + name);
}
const records = JSON.parse(readFileSync('public/data/statues.json'));
const photos = new Set(records.filter(r => r.credit).map(r => r.photo));
const shared = duplicates();
for (const id of photos) {
  const name = 'photos/statues/' + id + '.webp';
  const file = join(dist, 'photos/statues', shared[name] ?? id + '.webp');
  const buf = readFileSync(file);
  assert.equal(buf.toString('ascii', 8, 12), 'WEBP', file);
}
console.log(packedJson.size, 'files identical after decompression,', photos.size, 'card photos present');

// node scripts/check_statue_colour.mjs [--fit] [id ...]
// Project both meshes onto the same six orthographic views. Depth test
// before comparing the common silhouette, so invisible faces do not count.
// Linear interpolation as in statueMesh, D65 Lab per 8 x 8 pixel field.
import { readFileSync } from 'node:fs';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { compare, matchFar } from '../sculpture/colour.mjs';

const read = (file) => readFileSync(new URL('../public/data/' + file, import.meta.url));
const far = read('statues.bin'),
  records = JSON.parse(read('statues.json'));
await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
let growth = 0;
const rows = [];
const ids = new Set(process.argv.slice(2)),
  fit = ids.delete('--fit');
for (const {
  id,
  lods: [near, coarse],
} of records) {
  if (ids.size && !ids.has(id)) continue;
  const fine = { lod: near, bin: read('statues/' + id + '.bin') };
  const small = { lod: structuredClone(coarse), bin: far.subarray(coarse.off, coarse.off + coarse.len.reduce((a, b) => a + b, 0)) };
  const result = compare(near, fine.bin, coarse, small.bin);
  if (fit && result.mean > 1.5) {
    matchFar(fine, small, MeshoptEncoder);
    growth += small.lod.len[2] - coarse.len[2];
    result.after = compare(near, fine.bin, small.lod, small.bin).mean;
    if (result.after > result.mean + 0.0001) throw Error('Worse colour on ' + id);
  }
  rows.push({ id, ...result, bytes: undefined });
}
console.log('mean Lab\tpeak Lab\tfields\tid\ttrial');
for (const { id, mean, peak, fields, after } of rows.sort((a, b) => b.mean - a.mean))
  console.log([mean.toFixed(3), peak.toFixed(3), fields, id, (after ?? mean).toFixed(3)].join('\t'));
console.error(
  'bytes added',
  growth,
  rows.length,
  'statues,',
  rows.filter((r) => r.mean > 1.5).length,
  'above 1.5 before,',
  rows.filter((r) => (r.after ?? r.mean) > 1.5).length,
  'after,',
  rows.filter((r) => !r.fields).length,
  'without a far mesh',
);

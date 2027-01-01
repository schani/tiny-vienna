// node scripts/check_statue_colour.mjs [--fit] [id ...]
// Project both meshes onto the same six orthographic views. Depth test
// before comparing the common silhouette, so invisible faces do not count.
// Linear interpolation as in statueMesh, D65 Lab per 8 x 8 pixel field.
// After take_statue.py, --out=<empty directory> [same ids ...] writes a
// replacement pair to inspect before installing in public/data. Omit ids
// for a one-time pass over the original pack. Fine meshes never change.
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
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
const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--out='));
const ids = new Set(args.filter((a) => a !== out));
const fit = ids.delete('--fit') || !!out;
const packed = new Map();
for (const id of ids) if (!records.some((r) => r.id === id)) throw Error('Unknown statue ' + id);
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
    if (out) packed.set(id, small);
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

if (out) {
  let input = 0,
    offset = 0;
  const chunks = [];
  for (const {
    id,
    lods: [, lod],
  } of records) {
    if (lod.off !== input) throw Error('Bad offset for ' + id);
    input += lod.len.reduce((n, x) => n + x, 0);
    const fixed = packed.get(id);
    const bytes = fixed?.bin ?? far.subarray(lod.off, input);
    if (fixed) lod.len = fixed.lod.len;
    if (bytes.length !== lod.len.reduce((n, x) => n + x, 0)) throw Error('Bad size for ' + id);
    chunks.push(bytes);
    lod.off = offset;
    offset += bytes.length;
  }
  if (input !== far.length || offset !== input + growth) throw Error('Invalid total length');
  const folder = out.slice('--out='.length);
  if (!folder) throw Error('Specify an output directory');
  writeFileSync(join(folder, 'statues.bin'), Buffer.concat(chunks), { flag: 'wx' });
  writeFileSync(join(folder, 'statues.json'), JSON.stringify(records), { flag: 'wx' });
}

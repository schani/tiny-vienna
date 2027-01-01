// Inventory lossless repacking candidates. XUASTC can itself contain Zstd streams.
// See Basis Universal, basisu_transcoder_internal.h, xuastc_ldr_syntax.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'public/data';
const files = readdirSync(root, { recursive: true }).filter(f => f.endsWith('.ktx2'));
assert(files.length, 'no KTX2 files in ' + root);
const counts = new Map();
for (const name of files) {
  const b = readFileSync(join(root, name));
  assert.equal(b.subarray(0, 12).toString('hex'), 'ab4b5458203230bb0d0a1a0a', name);
  const levels = b.readUInt32LE(40) || 1, scheme = b.readUInt32LE(44);
  for (let i = 0; i < levels; i++) {
    const offset = Number(b.readBigUInt64LE(80 + 24 * i));
    const size = Number(b.readBigUInt64LE(88 + 24 * i));
    assert(size && offset + size <= b.length, name + ' level ' + i);
    const syntax = ['arithmetic', 'hybrid Zstd', 'Zstd'][b[offset]] ?? 'unknown';
    const kind = scheme === 5 ? 'XUASTC ' + syntax : scheme === 2 ? 'Zstd' : 'scheme ' + scheme;
    const row = counts.get(kind) ?? { levels: 0, bytes: 0 };
    row.levels++;
    row.bytes += size;
    counts.set(kind, row);
  }
}
console.log(files.length, 'KTX2 files');
for (const [kind, row] of counts) console.log(kind, row.levels, 'levels,', row.bytes, 'bytes');

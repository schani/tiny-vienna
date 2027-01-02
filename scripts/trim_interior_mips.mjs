// Losslessly trim unread mip levels (>= 5) from base shop KTX2 files.
// src/render/interiors.ts uploads at most 5 levels (ASTC) or 2 levels (BC7).
// Copies compressed XUASTC level 0..4 payloads and their 12-byte SGD slice
// descriptors verbatim and updates KTX2 header offsets.
// Usage: node scripts/trim_interior_mips.mjs [file.ktx2 ...]
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const KEEP = 5;

export function trimKtx2(buf, keep = KEEP) {
  assert.equal(buf.subarray(0, 12).toString('hex'), 'ab4b5458203230bb0d0a1a0a');
  const levels = buf.readUInt32LE(40);
  const scheme = buf.readUInt32LE(44);
  if (levels <= keep) return null;
  assert.equal(scheme, 5, 'Expected XUASTC_LDR supercompression (scheme 5)');
  const dfdOff = buf.readUInt32LE(48), dfdLen = buf.readUInt32LE(52);
  const kvdOff = buf.readUInt32LE(56), kvdLen = buf.readUInt32LE(60);
  const sgdOff = Number(buf.readBigUInt64LE(64)), sgdLen = Number(buf.readBigUInt64LE(72));
  assert.equal(sgdLen, levels * 12, 'Unexpected SGD slice descriptor size');
  const kept = [];
  for (let i = 0; i < keep; i++) {
    const off = Number(buf.readBigUInt64LE(80 + 24 * i));
    const len = Number(buf.readBigUInt64LE(88 + 24 * i));
    const uncomp = buf.readBigUInt64LE(96 + 24 * i);
    kept.push({ data: buf.subarray(off, off + len), uncomp });
  }
  const newDfdOff = 80 + 24 * keep;
  const newKvdOff = kvdLen ? newDfdOff + dfdLen : 0;
  const afterKvd = newDfdOff + dfdLen + kvdLen;
  const newSgdOff = (afterKvd + 7) & ~7;
  const newSgdLen = keep * 12;
  let cursor = newSgdOff + newSgdLen;
  // KTX2 stores levels smallest-first in the file body.
  const offsets = new Array(keep);
  for (let i = keep - 1; i >= 0; i--) {
    offsets[i] = cursor;
    cursor += kept[i].data.length;
  }
  const out = Buffer.alloc(cursor);
  buf.copy(out, 0, 0, 80);
  out.writeUInt32LE(keep, 40);
  out.writeUInt32LE(newDfdOff, 48);
  out.writeUInt32LE(newKvdOff, 56);
  out.writeBigUInt64LE(BigInt(newSgdOff), 64);
  out.writeBigUInt64LE(BigInt(newSgdLen), 72);
  for (let i = 0; i < keep; i++) {
    out.writeBigUInt64LE(BigInt(offsets[i]), 80 + 24 * i);
    out.writeBigUInt64LE(BigInt(kept[i].data.length), 88 + 24 * i);
    out.writeBigUInt64LE(kept[i].uncomp, 96 + 24 * i);
  }
  buf.copy(out, newDfdOff, dfdOff, dfdOff + dfdLen);
  if (kvdLen) buf.copy(out, newKvdOff, kvdOff, kvdOff + kvdLen);
  buf.copy(out, newSgdOff, sgdOff, sgdOff + newSgdLen);
  for (let i = keep - 1; i >= 0; i--) kept[i].data.copy(out, offsets[i]);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = process.argv.length > 2
    ? process.argv.slice(2)
    : readdirSync('public/data/interiors').sort().flatMap((s) =>
        ['day.ktx2', 'lamp.ktx2'].map((f) => join('public/data/interiors', s, f)));
  let before = 0, after = 0, trimmed = 0;
  for (const file of files) {
    const src = readFileSync(file);
    const dst = trimKtx2(src);
    before += src.length;
    if (dst) {
      writeFileSync(file, dst);
      after += dst.length;
      trimmed++;
    } else {
      after += src.length;
    }
  }
  console.log(`Trimmed ${trimmed}/${files.length} files: ${before} -> ${after} bytes (saved ${before - after})`);
}

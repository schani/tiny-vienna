import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import type { MeshData } from '../lib/sculpt.ts';

/** Append the two steps of a measured sculpture to the lettering and masonry made in the workshop. */
export function appendScan(file: string, steps: MeshData[]) {
  const data = gunzipSync(readFileSync(file));
  // Tall monuments can exceed the signed 16-bit range at a quarter millimetre.
  const tall = data.toString('ascii', 0, 4) === 'TALL';
  const units = tall ? data.readUInt32LE(4) : 4000;
  let at = tall ? 8 : 0;
  for (const mesh of steps) {
    const n = data.readUInt32LE(at), count = data.readUInt32LE(at + 4);
    at += 8;
    const offset = mesh.pos.length / 3;
    for (let i = 0; i < n * 3; i++, at += 2) mesh.pos.push(data.readInt16LE(at) / units);
    for (let i = 0; i < n * 3; i++) mesh.nrm.push(data.readInt8(at++) / 127);
    for (let i = 0; i < n * 3; i++) mesh.col.push(data[at++]);
    for (let i = 0; i < count; i++, at += 4) mesh.idx.push(offset + data.readUInt32LE(at));
  }
  if (at !== data.length) throw new Error(`Unexpected scan length in ${file}`);
}

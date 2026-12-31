import { MeshoptDecoder } from 'meshoptimizer/decoder';

export interface StatueLod {
  /** where it begins in its file, and how long its four parts are there: places, directions, colours, indices */
  off: number;
  len: [number, number, number, number];
  n: number;
  i: number;
  wide: boolean;
  c: [number, number, number];
  s: number;
  lo: [number, number, number];
  hi: [number, number, number];
}

/** One shape as it lies in memory: places, directions, colours, indices one after the other. `coded`: its bytes in the file (sculpture/bake.ts). */
export function statueBytes(coded: Uint8Array, l: StatueLod): ArrayBuffer {
  const size = l.wide ? 4 : 2, into = new Uint8Array(l.n * 16 + l.i * size);
  let from = 0, to = 0;
  for (const [k, bytes] of [8, 4, 4, size].entries()) {
    const count = k < 3 ? l.n : l.i, part = coded.subarray(from, (from += l.len[k])), room = into.subarray(to, (to += count * bytes));
    if (!count) continue;
    if (k < 3) MeshoptDecoder.decodeVertexBuffer(room, count, bytes, part);
    else MeshoptDecoder.decodeIndexBuffer(room, count, bytes, part);
  }
  return into.buffer;
}

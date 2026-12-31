/** Packs the patches on the roofs for the graphics card, see cover.ts. */
import { pack, read } from './coverPack';

self.onmessage = async ({ data }: MessageEvent<Blob>) => {
  try {
    const packed = pack(await read(await data.arrayBuffer()));
    postMessage(packed, { transfer: [packed.palette.buffer, packed.table.buffer, packed.soft.buffer, ...packed.strips.map((s) => s.buffer)] });
  } catch {
    postMessage(null);
  }
};

import { buildBooksFromBin } from './booksGen';

self.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
  try {
    const built = buildBooksFromBin(data);
    (self as unknown as Worker).postMessage({ built }, [built.corners, built.indices, built.coarseIndices]);
  } catch (e) {
    (self as unknown as Worker).postMessage({ error: String(e instanceof Error ? e.stack ?? e.message : e) });
  }
};

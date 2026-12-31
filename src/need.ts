import { dropCachedFile, getCachedFile, putCachedFile } from './fileCache';

function hasRange(init?: RequestInit): boolean {
  if (!init?.headers) return false;
  if (init.headers instanceof Headers) return init.headers.has('range');
  if (Array.isArray(init.headers)) return init.headers.some(([k]) => k.toLowerCase() === 'range');
  return Object.keys(init.headers).some((k) => k.toLowerCase() === 'range');
}

/** Fetches and reads what the city cannot do without. A connection that breaks off, before the answer or in the middle of it, is tried again. */
export async function need<T>(url: string, read: (res: Response) => Promise<T>, init?: RequestInit, tries = 4): Promise<T> {
  const cacheable = (!init?.method || init.method.toUpperCase() === 'GET') && !hasRange(init) && init?.cache !== 'reload' && init?.cache !== 'no-store';
  if (cacheable) {
    const hit = await getCachedFile(url);
    if (hit) {
      try {
        return await read(hit);
      } catch {
        // Corrupted cached entry: evict and fetch fresh from network.
        await dropCachedFile(url);
      }
    }
  }
  for (let i = 1; ; i++) {
    try {
      // after a failure not what the browser has kept of it
      const res = await fetch(url, i > 1 ? { ...init, cache: 'reload' } : init);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      if (cacheable && res.status === 200) {
        // Read full body before caching so cut-off/broken downloads throw here and are never stored.
        const blob = await res.blob();
        const type = res.headers.get('content-type');
        const value = await read(new Response(blob, { status: 200, headers: type ? { 'content-type': type } : undefined }));
        void putCachedFile(url, blob, type);
        return value;
      }
      return await read(res);
    } catch (e) {
      if (i === tries) throw e;
      console.info(`again: ${url} (${String(e)})`);
    }
    await new Promise((f) => setTimeout(f, 300 * i * i));
  }
}

/** Inflates gzip-compressed .bin files produced for static hosts (e.g. GitHub Pages) that do not compress .bin responses; passes raw dev files through untouched. */
export async function maybeGunzip(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
  if (b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b) {
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  return buf;
}

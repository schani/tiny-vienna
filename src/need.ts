import { packedJson } from './cityFiles';
import { dropCachedFile, fileCacheEnabled, getCachedFile, MAX_CACHED_FILE, putCachedFile } from './fileCache';

function hasRange(init?: RequestInit): boolean {
  if (!init?.headers) return false;
  if (init.headers instanceof Headers) return init.headers.has('range');
  if (Array.isArray(init.headers)) return init.headers.some(([k]) => k.toLowerCase() === 'range');
  return Object.keys(init.headers).some((k) => k.toLowerCase() === 'range');
}

/** Fetches and reads what the city cannot do without. A connection that breaks off, before the answer or in the middle of it, is tried again. */
export async function need<T>(url: string, read: (res: Response) => Promise<T>, init?: RequestInit, tries = 4): Promise<T> {
  const cacheable = fileCacheEnabled() && (!init?.method || init.method.toUpperCase() === 'GET') && !hasRange(init) && init?.cache !== 'reload' && init?.cache !== 'no-store';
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
      // On retry bypass HTTP cache; on a cacheable miss revalidate ('no-cache') so stale max-age=600 entries from an earlier deploy are never stored under the new build.
      const reqInit = i > 1 ? { ...init, cache: 'reload' as RequestCache } : cacheable ? { ...init, cache: 'no-cache' as RequestCache } : init;
      const res = await fetch(url, reqInit);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      const ct = res.headers.get('content-type');
      if (ct?.includes('text/html') && !/\.html?(?:$|\?)/i.test(url)) throw new Error(`html ${url}`);
      const len = Number(res.headers.get('content-length') || 0);
      const headers = new Headers();
      if (ct) headers.set('content-type', ct);
      const cr = res.headers.get('content-range');
      if (cr) headers.set('content-range', cr);
      // Read full body before passing to `read` or caching so cut-off/64 KB truncated downloads throw here on both 200 and 206 paths and are never stored or used.
      if (cacheable && res.status === 200 && len <= MAX_CACHED_FILE) {
        const blob = typeof res.blob === 'function' ? await res.blob() : new Blob([await res.arrayBuffer()]);
        // less than the server announced: see citizens.ts. Thrown here it is neither kept nor used, and asked for again past the cache
        if (len && blob.size !== len && !res.headers.get('content-encoding')) throw new Error(`${blob.size} of ${len} bytes`);
        if (!blob.size) throw new Error(`empty body ${url}`);
        headers.set('content-length', String(blob.size));
        const value = await read(new Response(blob, { status: 200, headers }));
        if (blob.size <= MAX_CACHED_FILE) void putCachedFile(url, blob, ct);
        return value;
      }
      const buf = await res.arrayBuffer();
      if (len && buf.byteLength !== len && !res.headers.get('content-encoding')) throw new Error(`${buf.byteLength} of ${len} bytes`);
      if (res.status === 200 && !buf.byteLength) throw new Error(`empty body ${url}`);
      headers.set('content-length', String(buf.byteLength));
      return await read(new Response(buf, { status: res.status, headers }));
    } catch (e) {
      if (init?.signal?.aborted || i === tries) throw e;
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

/** Inflate once, before sharing the Blob with workers. Keep the smaller response in the file cache. */
export function cityFile(name: string): Promise<Blob> {
  if (__BUILD__ && packedJson.has(name)) {
    return need(`./data/${name}.gz`, (res) => new Response(res.body!.pipeThrough(new DecompressionStream('gzip'))).blob());
  }
  return need(`./data/${name}`, (res) => res.blob());
}

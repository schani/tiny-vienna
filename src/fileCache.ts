/**
 * Build-versioned Cache Storage for static data and shipped parts, so repeat visits stay fast past GitHub Pages' 10-minute
 * HTTP cache lifetime. Keyed on __FILES__ (which hashes __BUILD__ together with every file in public/data), so any code or
 * data deploy invalidates the cache completely and can never serve a stale mix. Callers fetch with cache: 'no-cache' before
 * storing so the browser HTTP cache cannot poison a new deploy, only write after full download & parse succeed, skip very
 * large single files to avoid double-buffering, and disable cleanly on private-mode quota limits or Safari SecurityError.
 */

export const FILE_CACHE_PREFIX = 'tiny-wien-files-';
const filesId = (): string => (typeof __FILES__ === 'string' ? __FILES__ : '');
export const fileCacheName = (): string => FILE_CACHE_PREFIX + filesId();

/** Max single-file size to buffer & cache (25 MB), total file-cache cap (180 MB), and safe quota share. */
export const MAX_CACHED_FILE = 25e6;
const MAX_FILES = 1.8e8, MOST = 1.6e9, SHARE = 0.4, LOOK = 2e7;

let opened: Promise<Cache | null> | undefined;
let disabled = false;

function cacheStorage(): CacheStorage | null {
  try {
    return typeof caches === 'undefined' ? null : caches;
  } catch {
    disabled = true;
    return null;
  }
}

export function fileCacheEnabled(): boolean {
  if (disabled || !filesId()) return false;
  if (!cacheStorage()) return false;
  // Do not pollute Cache Storage during ?bake
  try {
    if (typeof location !== 'undefined' && location.search.includes('bake')) return false;
  } catch { /* ignore */ }
  return true;
}

function openCache(): Promise<Cache | null> {
  if (!fileCacheEnabled()) return Promise.resolve(null);
  return (opened ??= (async () => {
    try {
      const storage = cacheStorage();
      return storage ? await storage.open(fileCacheName()) : null;
    } catch {
      disabled = true;
      return null;
    }
  })());
}

let room: Promise<number> | undefined;
let written = 0;
let totalWritten = 0;
const left = (): Promise<number> =>
  (room ??= (async () => {
    try {
      const { quota = 0, usage = 0 } = await navigator.storage.estimate();
      return Math.min(MOST, quota * SHARE) - usage;
    } catch {
      return 0;
    }
  })());

export function absUrl(url: string): string {
  try {
    return new URL(url, self.location.href).href;
  } catch {
    return url;
  }
}

export async function getCachedFile(url: string): Promise<Response | null> {
  if (!fileCacheEnabled()) return null;
  try {
    const cache = await openCache();
    const hit = await cache?.match(absUrl(url));
    return hit ?? null;
  } catch {
    return null;
  }
}

export async function putCachedFile(url: string, blob: Blob, contentType?: string | null): Promise<void> {
  if (!fileCacheEnabled() || !blob.size || blob.size > MAX_CACHED_FILE) return;
  const cache = await openCache();
  if (!cache) return;
  if (totalWritten + blob.size > MAX_FILES) return;
  if (written > LOOK) [room, written] = [undefined, 0];
  if (written + blob.size > (await left())) return;
  written += blob.size;
  totalWritten += blob.size;
  try {
    const headers: Record<string, string> = {};
    if (contentType) headers['content-type'] = contentType;
    await cache.put(absUrl(url), new Response(blob, { status: 200, headers }));
  } catch {
    // Full disk, small private-window quota, or restricted storage: stop caching further files, keep running.
    disabled = true;
    [room, written] = [Promise.resolve(0), 0];
  }
}

export async function dropCachedFile(url: string): Promise<void> {
  if (!fileCacheEnabled()) return;
  try {
    const cache = await openCache();
    await cache?.delete(absUrl(url));
  } catch { /* ignore */ }
}

/** Once all built crates are stored in tiny-wien-<build>, remove redundant shipped /parts/ files from the file cache. */
export async function dropCachedParts(): Promise<void> {
  if (!fileCacheEnabled()) return;
  try {
    const cache = await openCache();
    if (!cache) return;
    for (const req of await cache.keys()) {
      if (new URL(req.url).pathname.includes('/parts/')) await cache.delete(req);
    }
  } catch { /* ignore */ }
}

/**
 * Build-versioned Cache Storage for static data and shipped parts, so repeat visits stay fast past GitHub Pages' 10-minute
 * HTTP cache lifetime. Keyed on __BUILD__ (which hashes code, fonts, data, and tree assets), so a deploy can never serve a
 * stale mix of old scripts and new data. Callers only write after a full download & parse succeeds, and quota/disk errors
 * disable further writes cleanly without breaking the load.
 */

export const FILE_CACHE_PREFIX = 'tiny-wien-files-';
const buildId = (): string => (typeof __BUILD__ === 'string' ? __BUILD__ : '');
export const fileCacheName = (): string => FILE_CACHE_PREFIX + buildId();

/** At most 180 MB of raw fetched files, and within the browser's safe quota share. */
const MAX_FILES = 1.8e8, MOST = 1.6e9, SHARE = 0.4, LOOK = 2e7;

let opened: Promise<Cache | null> | undefined;
let disabled = false;

function enabled(): boolean {
  if (disabled || typeof caches === 'undefined' || !buildId()) return false;
  // Do not pollute Cache Storage during ?bake
  try {
    if (typeof location !== 'undefined' && location.search.includes('bake')) return false;
  } catch { /* ignore */ }
  return true;
}

function openCache(): Promise<Cache | null> {
  if (!enabled()) return Promise.resolve(null);
  return (opened ??= caches.open(fileCacheName()).catch(() => {
    disabled = true;
    return null;
  }));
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
  if (!enabled()) return null;
  try {
    const cache = await openCache();
    const hit = await cache?.match(absUrl(url));
    return hit ?? null;
  } catch {
    return null;
  }
}

export async function putCachedFile(url: string, blob: Blob, contentType?: string | null): Promise<void> {
  if (!enabled() || !blob.size) return;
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
    // Full disk or storage unavailable: stop caching further files, keep running.
    disabled = true;
    [room, written] = [Promise.resolve(0), 0];
  }
}

export async function dropCachedFile(url: string): Promise<void> {
  if (!enabled()) return;
  try {
    const cache = await openCache();
    await cache?.delete(absUrl(url));
  } catch { /* ignore */ }
}

/** Once all built crates are stored in tiny-wien-<build>, remove redundant shipped /parts/ files from the file cache. */
export async function dropCachedParts(): Promise<void> {
  if (!enabled()) return;
  try {
    const cache = await openCache();
    if (!cache) return;
    for (const req of await cache.keys()) {
      if (new URL(req.url).pathname.includes('/parts/')) await cache.delete(req);
    }
  } catch { /* ignore */ }
}

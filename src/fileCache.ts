/**
 * Build-versioned Cache Storage for static data and shipped parts, so repeat visits stay fast past GitHub Pages' 10-minute
 * HTTP cache lifetime. Keyed on __FILES__ (which hashes __BUILD__ together with every file in public/data), so any code or
 * data deploy invalidates the cache completely and can never serve a stale mix.
 *
 * Size enforcement is global across page, workers, and repeat visits: all mutations are serialized through Web Locks
 * (`navigator.locks`) against a persistent index stored in the cache. Startup assets (core data, parts, trees, terrain,
 * surfaces) are pinned and always keep their place; later on-foot assets (interiors, statues, scans, dom, prunksaal,
 * people, sky, vehicles) only use the remaining budget and evict least-recently-used entries first.
 */

export const FILE_CACHE_PREFIX = 'tiny-wien-files-';
const filesId = (): string => (typeof __FILES__ === 'string' ? __FILES__ : '');
export const fileCacheName = (): string => FILE_CACHE_PREFIX + filesId();

/**
 * Max single-file size to buffer & cache (25 MB), total file-cache cap across all contexts & visits (240 MB),
 * and overall origin quota guard (at most 1.6 GB or 40% of browser quota).
 * 240 MB fits ~98 MB of startup assets during visit 1 (~38 MB once dropCachedParts runs) plus all ~20 shop
 * interiors (~68 MB) and generous room for statues, scans, dom, and prunksaal on foot.
 */
export const MAX_CACHED_FILE = 25e6;
export const MAX_FILES = 2.4e8;
const MOST = 1.6e9, SHARE = 0.4;

const INDEX_URL = 'https://tiny-wien.invalid/__index__';
const LOCK_NAME = 'tiny-wien-file-cache';

/** On-foot / optional paths under public/data/ that may only use leftover space and evict LRU first. */
const ON_FOOT = /\/data\/(?:interiors|statues|scans|dom|dom-out|prunksaal|people|sky|vehicles)\/|\/data\/(?:dom-light\.bin|dom-pictures\.jpg|statues\.bin)(?:$|\?)/;

/** Startup files (parts, core data, trees, terrain, surfaces) are pinned; on-foot files are LRU-evictable. */
export function isPinnedUrl(url: string): boolean {
  try {
    const p = new URL(url, 'https://tiny-wien.invalid').pathname;
    if (p.includes('/parts/')) return true;
    if (ON_FOOT.test(p)) return false;
    return p.includes('/data/');
  } catch {
    return false;
  }
}

type Entry = [size: number, usedAt: number, pinned: 0 | 1];
type Index = Record<string, Entry>;

let opened: Promise<Cache | null> | undefined;
let disabled = false;
let localQueue: Promise<unknown> = Promise.resolve();
let clock = 0;
const nextAt = (): number => {
  const now = Date.now();
  clock = now > clock ? now : clock + 1;
  return clock;
};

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

async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  try {
    const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
    if (locks?.request) return await (locks.request(LOCK_NAME, () => fn()) as Promise<T>);
  } catch { /* fall back to in-context serialization */ }
  const run = localQueue.then(fn, fn);
  localQueue = run.catch(() => {});
  return run;
}

async function loadIndex(cache: Cache): Promise<Index> {
  try {
    const hit = await cache.match(INDEX_URL);
    if (hit) {
      const parsed = (await hit.json()) as Index;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch { /* rebuild below */ }
  const index: Index = {};
  try {
    for (const req of await cache.keys()) {
      if (req.url === INDEX_URL) continue;
      const res = await cache.match(req);
      if (!res) continue;
      const len = Number(res.headers.get('content-length') || 0) || (await res.blob()).size;
      const at = Number(res.headers.get('x-tw-at') || 0);
      index[req.url] = [len, at, isPinnedUrl(req.url) ? 1 : 0];
    }
  } catch { /* ignore */ }
  return index;
}

async function saveIndex(cache: Cache, index: Index): Promise<void> {
  await cache.put(INDEX_URL, new Response(JSON.stringify(index), { status: 200, headers: { 'content-type': 'application/json' } }));
}

async function budget(indexTotal: number): Promise<number> {
  try {
    const { quota = 0, usage = 0 } = await navigator.storage.estimate();
    if (quota <= 0) return 0;
    const otherUsage = Math.max(0, usage - indexTotal);
    return Math.min(MAX_FILES, Math.max(0, Math.min(MOST, quota * SHARE) - otherUsage));
  } catch {
    return 0;
  }
}

export function absUrl(url: string): string {
  try {
    return new URL(url, self.location.href).href;
  } catch {
    return url;
  }
}

const touchedAt = new Map<string, number>();

function touchCachedFile(abs: string): void {
  const now = Date.now();
  if (now - (touchedAt.get(abs) ?? 0) < 1000) return;
  touchedAt.set(abs, now);
  void withLock(async () => {
    const cache = await openCache();
    if (!cache) return;
    const index = await loadIndex(cache);
    const entry = index[abs];
    if (!entry || entry[2] === 1) return;
    entry[1] = nextAt();
    try {
      await saveIndex(cache, index);
    } catch { /* non-fatal */ }
  });
}

export async function getCachedFile(url: string): Promise<Response | null> {
  if (!fileCacheEnabled()) return null;
  const abs = absUrl(url);
  if (abs === INDEX_URL) return null;
  try {
    const cache = await openCache();
    const hit = await cache?.match(abs);
    if (hit && !isPinnedUrl(abs)) touchCachedFile(abs);
    return hit ?? null;
  } catch {
    return null;
  }
}

export async function putCachedFile(url: string, blob: Blob, contentType?: string | null): Promise<void> {
  if (!fileCacheEnabled() || !blob.size || blob.size > MAX_CACHED_FILE) return;
  const abs = absUrl(url);
  if (abs === INDEX_URL) return;
  const pinned = isPinnedUrl(abs);
  await withLock(async () => {
    if (!fileCacheEnabled()) return;
    const cache = await openCache();
    if (!cache) return;
    const index = await loadIndex(cache);
    let indexTotal = 0;
    let total = 0;
    let pinnedTotal = 0;
    for (const [k, [sz, , p]] of Object.entries(index)) {
      indexTotal += sz;
      if (k === abs) continue;
      total += sz;
      if (p === 1) pinnedTotal += sz;
    }
    const cap = await budget(indexTotal);
    // Pinned files never get evicted to make room for on-foot files; if even pinned + this file exceeds cap, skip writing.
    if (pinnedTotal + blob.size > cap) return;

    let dirty = false;
    const evictable = Object.entries(index)
      .filter(([k, [, , p]]) => k !== abs && p === 0)
      .sort((a, b) => a[1][1] - b[1][1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

    while (total + blob.size > cap && evictable.length) {
      const [k, [sz]] = evictable.shift()!;
      await cache.delete(k).catch(() => {});
      delete index[k];
      total -= sz;
      dirty = true;
    }
    if (total + blob.size > cap) {
      if (dirty) await saveIndex(cache, index).catch(() => {});
      return;
    }

    const at = nextAt();
    const headers: Record<string, string> = { 'content-length': String(blob.size), 'x-tw-at': String(at) };
    if (contentType) headers['content-type'] = contentType;
    const write = () => cache.put(abs, new Response(blob, { status: 200, headers }));
    try {
      await write();
    } catch {
      // Sudden quota pressure: for startup files, try freeing any remaining evictable entries once before disabling.
      if (pinned && evictable.length) {
        while (evictable.length) {
          const [k] = evictable.shift()!;
          await cache.delete(k).catch(() => {});
          delete index[k];
          dirty = true;
        }
        try {
          await write();
        } catch {
          disabled = true;
          if (dirty) await saveIndex(cache, index).catch(() => {});
          return;
        }
      } else {
        disabled = true;
        if (dirty) await saveIndex(cache, index).catch(() => {});
        return;
      }
    }
    index[abs] = [blob.size, at, pinned ? 1 : 0];
    try {
      await saveIndex(cache, index);
    } catch {
      disabled = true;
    }
  });
}

export async function dropCachedFile(url: string): Promise<void> {
  if (!fileCacheEnabled()) return;
  const abs = absUrl(url);
  await withLock(async () => {
    const cache = await openCache();
    if (!cache) return;
    try {
      await cache.delete(abs);
      const index = await loadIndex(cache);
      if (abs in index) {
        delete index[abs];
        await saveIndex(cache, index);
      }
    } catch { /* ignore */ }
  });
}

/** Once all built crates are stored in tiny-wien-<build>, remove redundant shipped /parts/ files from the file cache. */
export async function dropCachedParts(retain?: ReadonlySet<string>): Promise<void> {
  if (!fileCacheEnabled()) return;
  await withLock(async () => {
    const cache = await openCache();
    if (!cache) return;
    try {
      const index = await loadIndex(cache);
      let changed = false;
      for (const req of await cache.keys()) {
        if (req.url === INDEX_URL) continue;
        const file = new URL(req.url).pathname.split('/parts/')[1];
        if (file && !retain?.has(file)) {
          await cache.delete(req);
          if (req.url in index) {
            delete index[req.url];
            changed = true;
          }
        }
      }
      if (changed) await saveIndex(cache, index);
    } catch { /* ignore */ }
  });
}

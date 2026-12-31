/**
 * Keeps what the workers have built in the browser's storage: shapes that the page let go of come back from there, and so does the
 * whole city on the next visit. Every version of the site has a drawer of its own; those of older ones are thrown away.
 * Where there is no storage, or no room, the caller gets the bytes back as a `Blob` and keeps them itself.
 */

import { fileCacheName } from '../fileCache';
import { free } from '../render/free';

const NAME = 'tiny-wien-';
/** bytes at most, and part of what the browser would give us */
const MOST = 1.6e9, SHARE = 0.4;

let drawer: Promise<Cache | null> | undefined;
const open = () =>
  (drawer ??= (async () => {
    // while the site is being worked on every build is a new one
    try {
      if (typeof caches === 'undefined' || !__BUILD__) return null;
      return await caches.open(NAME + __BUILD__);
    } catch {
      return null;
    }
  })());
const address = (key: string) => `https://tiny-wien.invalid/${encodeURIComponent(key)}`;

/** Throws away what older versions have left. Call once. */
export async function tidy(): Promise<void> {
  try {
    if (typeof caches === 'undefined') return;
    for (const k of await caches.keys()) if (k.startsWith(NAME) && k !== NAME + __BUILD__ && k !== fileCacheName()) await caches.delete(k);
  } catch { /* no storage, nothing to tidy */ }
}

/** Part ids already stored for `mark` in this build's cache (so a repeat visit can recall them even if an earlier visit ended before `whole`). */
export async function keptParts(mark: string): Promise<Set<string>> {
  const out = new Set<string>();
  try {
    const cache = await open();
    if (!cache) return out;
    const prefix = `${mark}/`;
    for (const req of await cache.keys()) {
      const idx = req.url.indexOf('.invalid/');
      if (idx < 0) continue;
      const key = decodeURIComponent(req.url.slice(idx + 9));
      if (!key.startsWith(prefix)) continue;
      const rest = key.slice(prefix.length);
      if (rest.startsWith('picture ') || rest.startsWith('small ')) continue;
      // Only top-level part drawers (work ids may contain one slash like "stephansdom/nave", "landmarks/khm", "houses 0 -2 / 0 -3", whereas fine pieces append "/<pieceKey>")
      out.add(rest);
    }
  } catch { /* ignore */ }
  return out;
}

let room: Promise<number> | undefined;
/** what this worker may still write */
const left = () =>
  (room ??= (async () => {
    try {
      const { quota = 0, usage = 0 } = await navigator.storage.estimate();
      return Math.min(MOST, quota * SHARE) - usage;
    } catch {
      return 0;
    }
  })());
let written = 0;
/** then we ask again what the others have written */
const LOOK = 5e7;

/** null if it is kept */
export async function keep(key: string, bytes: Uint8Array): Promise<Blob | null> {
  const len = bytes.length;
  const blob = new Blob([bytes as BlobPart]);
  free(bytes);
  const cache = await open();
  if (written > LOOK) [room, written] = [undefined, 0];
  if (!cache || (written += len) > (await left())) return blob;
  try {
    await cache.put(address(key), new Response(blob));
    return null;
  } catch {
    // full after all
    [room, written] = [Promise.resolve(0), 0];
    return blob;
  }
}

export async function fetchKept(key: string): Promise<ArrayBuffer | null> {
  try {
    const found = await (await open())?.match(address(key));
    return found ? await found.arrayBuffer() : null;
  } catch {
    return null;
  }
}

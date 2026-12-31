/** Fetches and reads what the city cannot do without. A connection that breaks off, before the answer or in the middle of it, is tried again. */
export async function need<T>(url: string, read: (res: Response) => Promise<T>, init?: RequestInit, tries = 4): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      // after a failure not what the browser has kept of it
      const res = await fetch(url, i > 1 ? { ...init, cache: 'reload' } : init);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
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

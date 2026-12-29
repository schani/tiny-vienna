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

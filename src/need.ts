/** Fetches what the city cannot do without: a connection that breaks off is tried again. */
export async function need(url: string, tries = 4): Promise<Response> {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 404 || i === tries) return res;
    } catch (e) {
      if (i === tries) throw e;
    }
    await new Promise((f) => setTimeout(f, 400 * i * i));
  }
}

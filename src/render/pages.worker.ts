import { need } from '../need';
import { Reader, code, page } from './pages';

/** Fetches pages of clustered shapes and unpacks them, see pages.ts. */
export interface PageJob { id: number; at: number; bytes: number; corners: number; indices: number; clusters: number; groups: number; /** where its corners will lie on the graphics card */ base: number }
export interface Ask { url: string; step: number; pages: PageJob[] }
export interface PageData { id: number; corners: ArrayBuffer; index: ArrayBuffer; /** four numbers each */ spheres: ArrayBuffer; /** finer group, first index, indices */ parts: ArrayBuffer; starts: ArrayBuffer }

/** each page as soon as it is unpacked; at the end of an ask what did not come */
export type Answer = { page: PageData } | { failed: number[] };

const post = (m: Answer, t: Transferable[] = []) => (self as unknown as Worker).postMessage(m, t);
/** servers that do not know about parts of files send all of it */
const whole = new Map<string, Promise<ArrayBuffer>>();

async function bytes(url: string, from: number, to: number): Promise<ArrayBuffer> {
  const had = whole.get(url);
  if (had) return (await had).slice(from, to);
  return need(url, async (r) => {
    if (r.status === 206) return r.arrayBuffer();
    const all = await r.arrayBuffer();
    whole.set(url, Promise.resolve(all));
    return all.slice(from, to);
  }, { headers: { Range: `bytes=${from}-${to - 1}` } });
}

const reader = new Reader();

self.onmessage = async ({ data }: MessageEvent<Ask>) => {
  const { url, step, pages } = data;
  let done = 0;
  try {
    const from = pages[0].at, last = pages[pages.length - 1];
    const buf = await bytes(url, from, last.at + last.bytes);
    for (const p of pages) {
      const { corners, index, spheres, parts, starts } = page(p.corners, p.indices, p.clusters, p.groups);
      code(reader.open(new Uint8Array(buf, p.at - from, p.bytes)), { corners, index, spheres, parts, starts }, step);
      const whole = new Int32Array(corners.buffer), place = new Float32Array(corners.buffer);
      for (let i = 0; i < whole.length; i += 5) for (let a = 0; a < 3; a++) place[i + a] = whole[i + a] * step;
      for (let i = 0; i < index.length; i++) index[i] += p.base;
      const one = { id: p.id, corners: corners.buffer, index: index.buffer, spheres: spheres.buffer, parts: parts.buffer, starts: starts.buffer };
      post({ page: one }, [one.corners, one.index, one.spheres, one.parts, one.starts]);
      done++;
    }
  } catch (e) {
    console.warn('part of a shape did not arrive', url, e);
  }
  post({ failed: pages.slice(done).map((p) => p.id) });
};

import { need } from '../need';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

/** Fetches pages of clustered shapes and unpacks them; the format is described in scripts/clusters/cluster.cpp. */
export interface PageJob { id: number; at: number; bytes: number; corners: number; indices: number; clusters: number; groups: number; /** where its corners will lie on the graphics card */ base: number }
export interface Ask { url: string; step: number; pages: PageJob[] }
export interface PageData { id: number; corners: ArrayBuffer; index: ArrayBuffer; /** four numbers each */ spheres: ArrayBuffer; /** finer group, first index, indices */ parts: ArrayBuffer; starts: ArrayBuffer }

const post = (m: { pages: PageData[] } | { failed: number[] }, t: Transferable[] = []) => (self as unknown as Worker).postMessage(m, t);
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

self.onmessage = async ({ data }: MessageEvent<Ask>) => {
  const { url, step, pages } = data;
  try {
    await MeshoptDecoder.ready;
    const from = pages[0].at, last = pages[pages.length - 1];
    const buf = await bytes(url, from, last.at + last.bytes);
    const out: PageData[] = [], moved: Transferable[] = [];
    for (const p of pages) {
      const o = p.at - from, [nv, ni] = new Uint32Array(buf, o, 2), pad = (n: number) => (n + 3) & ~3;
      const corners = new Uint8Array(p.corners * 20), index = new Uint32Array(p.indices);
      MeshoptDecoder.decodeVertexBuffer(corners, p.corners, 20, new Uint8Array(buf, o + 8, nv));
      MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), p.indices, 4, new Uint8Array(buf, o + 8 + pad(nv), ni));
      const whole_ = new Int32Array(corners.buffer), place = new Float32Array(corners.buffer);
      for (let i = 0; i < whole_.length; i += 5) for (let a = 0; a < 3; a++) place[i + a] = whole_[i + a] * step;
      for (let i = 0; i < index.length; i++) index[i] += p.base;
      const c = o + 8 + pad(nv) + pad(ni), f = new Float32Array(buf, c, p.clusters * 7), w = new Int32Array(buf, c, p.clusters * 7);
      const spheres = new Float32Array(p.clusters * 4), parts = new Int32Array(p.clusters * 3);
      for (let i = 0; i < p.clusters; i++) { for (let a = 0; a < 4; a++) spheres[i * 4 + a] = f[i * 7 + a]; for (let a = 0; a < 3; a++) parts[i * 3 + a] = w[i * 7 + 4 + a]; }
      const starts = new Uint32Array(p.groups + 1);
      starts.set(new Uint32Array(buf, c + p.clusters * 28, p.groups));
      starts[p.groups] = p.clusters;
      const one = { id: p.id, corners: corners.buffer, index: index.buffer, spheres: spheres.buffer, parts: parts.buffer, starts: starts.buffer };
      out.push(one);
      moved.push(one.corners, one.index, one.spheres, one.parts, one.starts);
    }
    post({ pages: out }, moved);
  } catch (e) {
    console.warn('part of a shape did not arrive', url, e);
    post({ failed: pages.map((p) => p.id) });
  }
};

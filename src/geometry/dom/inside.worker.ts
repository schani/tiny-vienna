import type { Baked } from '../../render/nave';
import { buildInside, type Inside } from './inside';
import { loadLight, loadWorks } from './load';

/** Builds the inside of the cathedral away from the page. */
export interface Delivery { inside: Omit<Inside, 'lights'>; light: Baked }

const worker = self as unknown as { onmessage: (e: MessageEvent<string>) => void; postMessage: (m: Delivery | { failed: string }, t: Transferable[]) => void };
const work = async (base: string) => {
  const [{ pieces, solids }, light] = await Promise.all([buildInside((ids) => loadWorks(ids, base)), loadLight(base)]);
  const moved = pieces.flatMap((p) => [p.at.buffer, p.nor.buffer, p.col.buffer, p.uv.buffer, p.index.buffer]);
  for (const f of [light.sky, light.lamps]) moved.push(f.light.buffer, f.dir.buffer);
  moved.push(light.suns.buffer);
  worker.postMessage({ inside: { pieces, solids }, light }, [...new Set(moved)] as Transferable[]);
};
worker.onmessage = ({ data }) => void work(data).catch((e) => worker.postMessage({ failed: String(e) }, []));

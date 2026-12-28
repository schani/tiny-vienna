import type { Baked } from '../../render/nave';
import { BOX } from '../../render/naveShader';
import type { Works } from './figures';

/** What the inside of the cathedral needs from the server. `base` ends in a slash. */

let records: Promise<Works['records']> | undefined;
/** near shapes of works of the sculpture kit */
export async function loadWorks(ids: string[], base: string): Promise<Works> {
  records ??= fetch(`${base}statues.json`).then((r) => r.json());
  const files = new Map(await Promise.all(ids.map(async (id): Promise<[string, ArrayBuffer]> => [id, await (await fetch(`${base}statues/${id}.bin`)).arrayBuffer()])));
  return { records: await records, read: (id) => files.get(id)! };
}

/** the baked light, see scripts/bake_dom_light.ts */
export async function loadLight(base: string): Promise<Baked> {
  const res = await fetch(`${base}dom-light.bin`);
  const bytes = await new Response(res.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [n] = new Float32Array(bytes, 0, 1);
  const towards = Array.from({ length: n }, (_, i) => [...new Float32Array(bytes, 4 + i * 12, 3)]);
  let o = 4 + n * 12;
  const m = BOX.cells[0] * BOX.cells[1] * BOX.cells[2], c = BOX.coarse[0] * BOX.coarse[1] * BOX.coarse[2];
  const wide = <A extends Uint16Array | Uint8Array>(from: A, to: A): A => { for (let i = 0; i < m; i++) for (let a = 0; a < 3; a++) to[i * 4 + a] = from[i * 3 + a]; return to; };
  const set = () => {
    const light = wide(new Uint16Array(bytes.slice(o, o + m * 6)), new Uint16Array(m * 4));
    const dir = wide(new Uint8Array(bytes, o + m * 6, m * 3), new Uint8Array(m * 4));
    o += m * 9;
    return { light, dir };
  };
  return { sky: set(), lamps: set(), suns: new Uint8Array(bytes, o, n * c * 4), towards };
}

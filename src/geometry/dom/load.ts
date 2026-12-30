import { need } from '../../need';
import type { Hall } from '../../render/hall';
import type { Baked } from '../../render/nave';

/** the baked light, see scripts/bake_dom_light.ts */
export async function loadLight(base: string, { files, box }: Hall): Promise<Baked> {
  const bytes = await need(`${base}${files.light}`, (res) => new Response(res.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const [n] = new Float32Array(bytes, 0, 1);
  const towards = Array.from({ length: n }, (_, i) => [...new Float32Array(bytes, 4 + i * 12, 3)]);
  let o = 4 + n * 12;
  const m = box.cells[0] * box.cells[1] * box.cells[2], c = box.coarse[0] * box.coarse[1] * box.coarse[2];
  const wide = <A extends Uint16Array | Uint8Array>(from: A, to: A): A => { for (let i = 0; i < m; i++) for (let a = 0; a < 3; a++) to[i * 4 + a] = from[i * 3 + a]; return to; };
  const set = () => {
    const light = wide(new Uint16Array(bytes.slice(o, o + m * 6)), new Uint16Array(m * 4));
    const dir = wide(new Uint8Array(bytes, o + m * 6, m * 3), new Uint8Array(m * 4));
    o += m * 9;
    return { light, dir };
  };
  return { sky: set(), lamps: set(), suns: new Uint8Array(bytes, o, n * c * 4), towards };
}

import { need } from '../need';
import type { Floor } from './below';
import { baseOf, groundHeight } from './terrain';

/**
 * Stairs, ramps and terraces in front of the landmarks: floors read off the models by scripts/build_steps.mjs. The file holds for each of them
 * squares in rows: 0 nothing, 1 the street beside, 2 wall, and from 10 on a floor, in centimetres over 20 m
 * under the datum of the model: some of them run on below the level street, down a slope.
 */
interface Head { key: string; record: string; x: number; z: number; res: number; w: number; h: number }

export interface Steps {
  box: [x0: number, z0: number, x1: number, z1: number];
  level: (x: number, z: number) => Floor | undefined;
  /** the street beside, which one steps down to */
  street: (x: number, z: number) => boolean;
}

const STREET = 1, WALL = 2, CM = 10, DATUM = 20;

export async function loadSteps(): Promise<Steps[]> {
  const file = new Uint8Array(await need('./data/steps.bin', (r) => r.arrayBuffer()));
  const size = new DataView(file.buffer).getUint32(0, true);
  const heads: Head[] = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + size)));
  const raw = await new Response(new Blob([file.subarray(4 + size)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  let from = 0;
  return heads.map(({ record, x: x0, z: z0, res, w, h }) => {
    const codes = new Uint16Array(raw, from, w * h);
    from += codes.byteLength;
    // rows are written as what changes from the one before
    for (let k = w; k < codes.length; k++) codes[k] += codes[k - w];
    const base = baseOf(record);
    const code = (x: number, z: number): number => {
      const i = Math.floor((x - x0) / res), j = Math.floor((z - z0) / res);
      return i >= 0 && j >= 0 && i < w && j < h ? codes[j * w + i] : 0;
    };
    return {
      box: [x0, z0, x0 + w * res, z0 + h * res],
      level: (x, z) => {
        const c = code(x, z);
        if (c < WALL) return undefined;
        const ground = groundHeight(x, z) + 0.2;
        return c === WALL ? { y: ground, kind: 'wall' } : { y: Math.max(ground, base + (c - CM) / 100 - DATUM), kind: 'steps' };
      },
      street: (x, z) => code(x, z) === STREET,
    };
  });
}

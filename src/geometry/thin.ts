import type { TypedArray } from 'three';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import type { Result, Welded } from '../render/weld';
import type { Built, Work } from './works';

/** Leaves out triangles of the coarse shapes that nobody can tell from the opening view: walls cut up around windows, flat paving. Takes too long for a visitor's browser, so only the parts that come with the site have it. */

/** Metres that may be left out: coarse shapes are off by more than that already. On the ground thin layers lie on each other, there only what is flat goes. */
const AWAY = 0.12, GROUND = 0.004;
/** how much a turned surface and another colour weigh against metres */
const TURNED = 0.3, COLOUR = 0.5;

export async function thin({ parcel }: Built, kind: Work['kind']): Promise<void> {
  await MeshoptSimplifier.ready;
  const seen = new Map<Result, number>();
  for (const m of parcel.meshes) {
    const shape = m.userData.shape as Result | undefined, e = m.matrix;
    if (!shape?.coarse || m.instances || m.userData.enclosure) continue;
    seen.set(shape, Math.max(seen.get(shape) ?? 1e-6, Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])));
  }
  const copies = new Set(parcel.meshes.filter((m) => m.instances).map((m) => m.userData.shape));
  for (const [shape, large] of seen) if (!copies.has(shape)) shape.coarse = thinner(shape.coarse!, shape, (kind === 'ground' || kind === 'walk' ? GROUND : AWAY) / large);
}

function thinner({ arrays, index, chunks }: Welded, result: Result, away: number): Welded {
  const { layout } = result;
  const strides = arrays.map((_, i) => layout.find((l) => l.at === i)!.stride), watched = layout.filter((l) => l.name === 'normal' || l.name === 'color');
  const wide = watched.length * 3, weights = watched.flatMap((l) => Array<number>(3).fill(l.name === 'normal' ? TURNED : COLOUR));
  const kept: number[][] = arrays.map(() => []), numbers: number[] = [];
  let corners = 0;
  const out = chunks.map(({ corner, from, count, box }) => {
    const own = Uint32Array.from(index.subarray(from, from + count)), n = own.reduce((a, b) => Math.max(a, b), 0) + 1;
    const about = new Float32Array(n * wide);
    watched.forEach(({ at, stride, offset }, w) => {
      const a = arrays[at], full = a instanceof Int8Array ? 127 : a instanceof Uint16Array ? 65535 : 1;
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) about[i * wide + w * 3 + k] = a[(corner + i) * stride + offset + k] / full;
    });
    const place = Float32Array.from(arrays[0].subarray(corner * 3, (corner + n) * 3));
    // The marked corners bound an opening, a railing or a sill.
    // Even attribute-aware simplification can remove a whole isolated
    // quad below AWAY without disturbing a single other vertex.
    const normal = result.front && watched.find(a => a.name === 'normal' && a.stride === 4);
    const normals = normal && arrays[normal.at];
    let locks: Uint8Array | null = null;
    if (normals instanceof Int8Array) for (let i = 0; i < n; i++) {
      const at = (corner + i) * 4 + 3;
      if (normals[at] !== 2) continue;
      locks ??= new Uint8Array(n);
      locks[i] = 1;
      normals[at] = 0;
    }
    const [left, error] = count && wide ? MeshoptSimplifier.simplifyWithAttributes(own, place, 3, about, wide, weights, locks, 0, away, ['ErrorAbsolute']) : [own, 0];
    if (result.area) result.error = Math.max(result.error ?? 0, error);
    const now = new Int32Array(n).fill(-1), first = corners, start = numbers.length;
    for (const i of left) {
      if (now[i] < 0) {
        now[i] = corners++ - first;
        arrays.forEach((a, b) => {
          for (let k = 0, at = (corner + i) * strides[b]; k < strides[b]; k++) kept[b].push(a[at + k]);
        });
      }
      numbers.push(now[i]);
    }
    return { corner: first, from: start, count: left.length, box };
  });
  return { arrays: arrays.map((a, b) => new (a.constructor as new (v: number[]) => TypedArray)(kept[b])), index: new Uint16Array(numbers), chunks: out };
}

import type { TypedArray } from 'three';
import { cratesReady, uncrate } from '../render/crate';
import { shrink } from '../render/shrink';
import { memoryOf, type Result, type Welded } from '../render/weld';
import { unload } from './shipped';
import { fetchKept } from './store';
import type { Built, Fine, Work } from './works';

/**
 * Lightweight drawer/crate operations for builder workers: unwrapping shipped parts, recalling cached parts,
 * and reading fine shapes or pictures from storage — without pulling in Three.js or city building code.
 */

/** notes how many bytes each corner takes */
export function corners(w: Welded, per: Map<TypedArray, number>): void {
  const count = w.chunks.length ? w.arrays[0].length / 3 : 0;
  if (!count) return;
  for (const a of w.arrays) per.set(a, a.byteLength / count);
  per.set(w.index, 0);
}

export function strides({ parcel }: Built): Map<TypedArray, number> {
  const per = new Map<TypedArray, number>();
  for (const g of parcel.geometries) {
    for (const a of Object.values(g.attributes)) per.set(a.array, a.size * a.array.BYTES_PER_ELEMENT);
    if (g.index) per.set(g.index.array, 0);
  }
  for (const m of parcel.meshes) {
    const s = m.userData.shape as Result | undefined;
    if (s?.near) corners(s.near, per);
    if (s?.coarse) corners(s.coarse, per);
    if (m.instances) per.set(m.instances.matrix, 64);
  }
  return per;
}

/** the memory of something that came out of a drawer */
export function movable({ parcel, walk }: Built): Transferable[] {
  const all = new Set<Transferable>(walk ? [walk.cells.buffer, walk.heights.buffer, walk.surf.buffer] as ArrayBuffer[] : []);
  for (const a of strides({ parcel } as Built).keys()) all.add(a.buffer as ArrayBuffer);
  for (const t of parcel.textures) if (t.data) all.add(t.data.buffer as ArrayBuffer);
  for (const m of parcel.meshes) if (m.userData.shape) for (const a of memoryOf(m.userData.shape as Result)) all.add(a);
  return [...all];
}

export async function recall(drawer: string, have: ReadonlySet<string>, open: (key: string) => Promise<ArrayBuffer | null>): Promise<Built | null> {
  await cratesReady;
  const bytes = await open(drawer);
  if (!bytes) return null;
  const built = await uncrate<Built>(bytes);
  // Several textures can use the same picture. The shipped drawer hands
  // out the very same buffer for that key and decoding consumes it.
  const decoded = new Map<string, Promise<Uint8Array | null>>();
  const pictures = await Promise.all(built.parcel.textures.map(async (t) => {
    if (t.data || !t.mark || have.has(t.mark)) return true;
    const key = `${t.whole ? 'small' : 'picture'} ${t.mark}`;
    const previous = decoded.get(key);
    if (!previous) decoded.set(key, open(key).then(found => found && uncrate<Uint8Array>(found)));
    const data = await decoded.get(key);
    // The page releases each texture separately after upload.
    if (data) t.data = previous ? data.slice() : data;
    return !!data;
  }));
  return pictures.every(Boolean) ? built : null;
}

export async function recallKept(mark: string, workId: string, have: ReadonlySet<string>): Promise<{ built: Built; moved: Transferable[] } | null> {
  const built = await recall(workId, have, (key) => fetchKept(`${mark}/${key}`));
  return built && { built, moved: movable(built) };
}

/** What a file that came with the site has of a part; the fine shapes have to be built. Null if it cannot be read. */
export async function unwrapPart(work: Work, blob: Blob, common: Blob | null, have: ReadonlySet<string>): Promise<{ built: Built; moved: Transferable[] } | null> {
  try {
    const crates = await unload(blob, common);
    const built = await recall(work.id, have, async (key) => crates.get(key) ?? null);
    return built && { built, moved: movable(built) };
  } catch (e) {
    console.warn(`${work.id} has to be built:`, e);
    return null;
  }
}

const unpackBlob = (blob: Blob) => blob.type === 'application/gzip'
  ? new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  : blob.arrayBuffer();

/** The fine shapes of a piece; `blob` if the storage did not take them. Null if they are gone. */
export async function fetchFine(mark: string, work: string, key: string, blob: Blob | null): Promise<Fine | null> {
  await cratesReady;
  const bytes = blob ? await unpackBlob(blob) : (await fetchKept(`${mark}/${work}/${key}`));
  return bytes && uncrate<Fine>(bytes);
}

/** The pixels of a large picture, in the same way; `small`: only its small copy, `curved` if its colours are sRGB */
export async function fetchPicture(mark: string, key: string, blob: Blob | null, small: { width: number; height: number; curved: boolean } | null): Promise<Uint8Array | null> {
  await cratesReady;
  const bytes = blob ? await unpackBlob(blob) : (await fetchKept(`${mark}/${key}`));
  if (!bytes) return null;
  const all = new Uint8Array((await uncrate<Uint8Array>(bytes)).buffer as ArrayBuffer);
  return small ? shrink(all, small.width, small.height, small.curved).data : all;
}

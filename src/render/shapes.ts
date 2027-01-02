import { painted } from './tints';
import { rememberPanes } from '../geometry/shopFolk';
import * as THREE from 'three';
import { bufferOf, handOver, release, strideOf } from './compact';
import { free } from './free';
import { constant, isConstant, showsTexture } from './programs';
import { runsIn, type Runs } from './runs';
import type { Part, Result, Task, Welded } from './weld';

/** Between meshes and the workers that make their shapes small. */

/** corners above which a mesh is cut into tiles and gets a coarse twin */
export const DENSE = 6000;
const TILE = 128;
/** metres that coarse twins may leave out */
export const coarseness = (): number => (Math.min(window.innerWidth, window.innerHeight) < 600 ? 0.75 : 0.55);

export const isPlain = ({ geometry: g, material }: THREE.Mesh): boolean =>
  !Array.isArray(material) && !g.index && !Object.keys(g.morphAttributes).length && !(g.getAttribute('position') as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute;
/** whether a mesh is worth it */
export const isDense = (m: THREE.Mesh, dense = DENSE): boolean => isPlain(m) && m.geometry.getAttribute('position').count > (m.userData.lod ? 0 : dense);

/** Stands for a mesh whose shapes are still to come: one empty triangle with everything their corners have. */
export function sketch({ layout, constants }: Result): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  for (const { name, size, normalized } of layout) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(size * 3), size, normalized));
  for (const { name, value } of constants) g.setAttribute(name, constant(...value));
  // it lies nowhere
  g.boundingBox = new THREE.Box3();
  g.boundingSphere = new THREE.Sphere();
  return g;
}

/** `sole`: no other mesh has any of its arrays; `keep`: it is still used as it is, and only wants a twin */
export type Rights = 'sole' | 'shared' | 'keep';

/** What a worker needs to know. */
export function taskFor(mesh: THREE.Mesh, id: number, cell: number, rights: Rights): Task {
  const { geometry: g } = mesh;
  const { lod } = mesh.userData;
  // The last authored level is already the simplified one. Snapping it
  // again (55–75 cm) welds opposite sides of pinnacles and pulls window
  // reveals away from the glass in another material. The fixed parts of
  // the cathedral share the same joints. Keep one welded copy of each.
  const authored = lod || (!Array.isArray(mesh.material) && mesh.material.userData.carved);
  // Each street material is welded separately. Snapping their shared
  // edges independently tears the kerb away from the paving and turns
  // 18 cm granite strips and round covers into a few diagonal slivers.
  const street = mesh.name.startsWith('surface-') || mesh.name === 'curbs' || mesh.name === 'cast-iron';
  const arrays = new Map<THREE.TypedArray, THREE.TypedArray>();
  const parts: Part[] = [];
  const corners = scanCorners.get(g);
  for (const [name, a] of Object.entries(g.attributes).sort(([n], [m]) => Number(m === 'position') - Number(n === 'position'))) {
    if (isConstant(a)) continue;
    const b = bufferOf(a);
    const stride = strideOf(b), offset = (a as THREE.InterleavedBufferAttribute).offset ?? 0;
    const start = corners ? offset - offset % stride : 0;
    if (!arrays.has(b.array)) arrays.set(b.array, corners ? b.array.slice(start, start + corners * stride) : rights === 'sole' ? b.array : rights === 'keep' ? b.array.slice() : handOver(b.array));
    parts.push({ name, array: arrays.get(b.array)!, size: a.itemSize, stride, offset: offset - start, normalized: a.normalized });
  }
  return {
    id,
    index: (corners ? g.index!.array.slice(g.drawRange.start, g.drawRange.start + g.drawRange.count) : g.index?.array.slice() ?? null) as Task['index'],
    parts,
    near: rights === 'keep' ? null : { tile: lod ? Infinity : TILE },
    coarse: lod?.upTo || (authored && rights !== 'keep') ? null : { cell: cell / mesh.matrixWorld.getMaxScaleOnAxis(), tile: TILE * 2, enclosure: !!mesh.userData.enclosure, street },
  };
}

/** arrays up to this many bytes share a buffer */
const SMALL = 1 << 16;
/** Puts the small arrays of several shapes together, those that come and go at the same time: graphics drivers give every buffer 16 kB or more, and there were tens of thousands. */
export function pool(list: Array<Welded | null>, layouts: Result[]): void {
  const heaps = new Map<string, { of: THREE.TypedArray; size: number; stride: number; parts: Array<[THREE.TypedArray, { base: number }]>; places: Array<(b: THREE.InterleavedBuffer | THREE.BufferAttribute) => void> }>();
  const add = (a: THREE.TypedArray, stride: number, place: { base: number }, put: (b: THREE.InterleavedBuffer | THREE.BufferAttribute) => void) => {
    const key = `${a.constructor.name}${stride}`;
    const heap = heaps.get(key) ?? { of: a, size: 0, stride, parts: [], places: [] };
    heaps.set(key, heap);
    place.base = heap.size;
    heap.size += a.length;
    heap.parts.push([a, place]);
    heap.places.push(put);
  };
  list.forEach((w, i) => {
    if (!w || !w.chunks.length) return;
    const shared: NonNullable<Welded['shared']> = (w.shared = { buffers: w.arrays.map(() => null), index: null });
    w.arrays.forEach((a, at) => {
      if (a.byteLength > SMALL) return;
      const place = { base: 0 };
      add(a, at === 0 && a instanceof Uint16Array ? 4 : layouts[i].layout.find((l) => l.at === at)!.stride, place, (buffer) => void (shared.buffers[at] = { buffer: buffer as THREE.InterleavedBuffer, base: place.base }));
    });
    const place = { base: 0 };
    if (w.index.byteLength <= SMALL) add(w.index, 0, place, (buffer) => void (shared.index = { buffer: buffer as THREE.BufferAttribute, base: place.base }));
  });
  for (const { of, size, stride, parts, places } of heaps.values()) {
    if (parts.length < 2) continue;
    // two-byte arrays may end between two places divisible by four; strides keep the rest in step
    const all = new (of.constructor as new (n: number) => THREE.TypedArray)(size);
    for (const [a, { base }] of parts) {
      all.set(a, base);
      free(a);
    }
    const buffer = stride ? new THREE.InterleavedBuffer(all, stride) : new THREE.BufferAttribute(all, 1);
    for (const put of places) put(buffer);
  }
}

// Statues sharing an upload can leave separately. Three drops every attribute
// on dispose, so leave each shared buffer attached only to its last owner.
const scanCorners = new WeakMap<THREE.BufferGeometry, number>();
const owners = new WeakMap<object, number>();
export function retainScan(g: THREE.BufferGeometry): void {
  const buffers = new Set<object>(Object.values(g.attributes).filter(a => !isConstant(a)).map(bufferOf));
  if (g.index) buffers.add(g.index);
  for (const b of buffers) owners.set(b, (owners.get(b) ?? 0) + 1);
}

export function disposeScan(g: THREE.BufferGeometry): void {
  // A shaper waiting for a worker may still need the original views.
  const attributes = g.attributes, index = g.index;
  g.attributes = { ...attributes };
  const shared = new Set<object>();
  const last = (b: object) => {
    if (shared.has(b)) return false;
    const n = owners.get(b) ?? 1;
    if (n <= 1) return true;
    owners.set(b, n - 1);
    shared.add(b);
    return false;
  };
  for (const [name, a] of Object.entries(g.attributes)) if (!last(bufferOf(a))) g.deleteAttribute(name);
  if (g.index && !last(g.index)) g.setIndex(null);
  g.dispose();
  g.attributes = attributes;
  g.setIndex(index);
}

/** Puts small arrays of non-dense static meshes arriving together into shared buffers, and frees CPU copies once uploaded. */
export function poolStatic(meshes: THREE.Mesh[], scans = false): void {
  const seenGeo = new Map<THREE.BufferGeometry, number>();
  const seenArray = new Map<THREE.TypedArray, number>();
  for (const m of meshes) seenGeo.set(m.geometry, (seenGeo.get(m.geometry) ?? 0) + 1);
  for (const g of seenGeo.keys()) {
    const own = new Set<THREE.TypedArray>();
    for (const a of Object.values(g.attributes)) {
      if (isConstant(a) || (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute) continue;
      const arr = bufferOf(a).array;
      if (arr) own.add(arr);
    }
    if (g.index?.array) own.add(g.index.array);
    for (const arr of own) seenArray.set(arr, (seenArray.get(arr) ?? 0) + 1);
  }

  type Ref = { g: THREE.BufferGeometry; name: string; attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute };
  type Part = { array: THREE.TypedArray; base: number; refs: Ref[] };
  const vHeaps = new Map<string, { of: THREE.TypedArray; stride: number; size: number; parts: Part[] }>();
  const iHeaps = new Map<string, { of: THREE.TypedArray; size: number; parts: Array<{ g: THREE.BufferGeometry; array: THREE.TypedArray; base: number }> }>();
  const toRelease: Array<THREE.BufferAttribute | THREE.InterleavedBufferAttribute> = [];
  const handledGeo = new Set<THREE.BufferGeometry>();

  for (const m of meshes) {
    const g = m.geometry;
    if (handledGeo.has(g)) continue;
    handledGeo.add(g);
    const pos = g.getAttribute('position');
    if (!pos || !pos.count) continue;
    if (!g.boundingBox) g.computeBoundingBox();
    if (!g.boundingSphere) g.computeBoundingSphere();
    const still = m.userData.moves === undefined;
    if (!still) continue;

    if (g.index && g.index.array instanceof Uint32Array && pos.count <= 65535 && seenGeo.get(g) === 1 && seenArray.get(g.index.array) === 1) {
      const old = g.index.array;
      const small = new Uint16Array(old.length);
      small.set(old);
      g.setIndex(new THREE.BufferAttribute(small, 1));
      seenArray.set(small, 1);
      free(old);
    }

    rememberPanes(g);
    const canPool =
      seenGeo.get(g) === 1 &&
      !g.groups.length &&
      !Object.keys(g.morphAttributes).length &&
      g.drawRange.start === 0;
    if (!canPool) {
      for (const a of Object.values(g.attributes)) if (!isConstant(a) && !(a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute) toRelease.push(a);
      if (g.index) toRelease.push(g.index);
      continue;
    }

    const byBuf = new Map<THREE.BufferAttribute | THREE.InterleavedBuffer, Ref[]>();
    for (const [name, a] of Object.entries(g.attributes)) {
      if (isConstant(a) || (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute) continue;
      const b = bufferOf(a);
      const list = byBuf.get(b) ?? [];
      list.push({ g, name, attr: a });
      byBuf.set(b, list);
    }
    if (scans) scanCorners.set(g, pos.count);
    const vertCount = Math.min(g.drawRange.count, pos.count);
    let pooledAnyAttr = false;
    for (const [b, refs] of byBuf) {
      const stride = strideOf(b);
      if (b.array && b.array.byteLength > 0 && b.array.byteLength <= SMALL && b.array.length % stride === 0 && seenArray.get(b.array) === 1) {
        const key = `${b.array.constructor.name}:${stride}`;
        let heap = vHeaps.get(key);
        if (!heap) vHeaps.set(key, (heap = { of: b.array, stride, size: 0, parts: [] }));
        heap.parts.push({ array: b.array, base: heap.size, refs });
        heap.size += b.array.length;
        pooledAnyAttr = true;
      } else {
        toRelease.push(refs[0].attr);
      }
    }
    if (pooledAnyAttr && !g.index) g.setDrawRange(0, vertCount);
    if (g.index) {
      const idx = g.index;
      if (idx.array && idx.array.byteLength > 0 && idx.array.byteLength <= SMALL && seenArray.get(idx.array) === 1) {
        const key = idx.array.constructor.name;
        let heap = iHeaps.get(key);
        if (!heap) iHeaps.set(key, (heap = { of: idx.array, size: 0, parts: [] }));
        heap.parts.push({ g, array: idx.array, base: heap.size });
        heap.size += idx.array.length;
      } else {
        toRelease.push(idx);
      }
    }
  }

  for (const { of, stride, size, parts } of vHeaps.values()) {
    if (parts.length < 2) {
      for (const p of parts) toRelease.push(p.refs[0].attr);
      continue;
    }
    const all = new (of.constructor as new (n: number) => THREE.TypedArray)(size);
    for (const { array, base } of parts) {
      all.set(array, base);
      free(array);
    }
    const buf = new THREE.InterleavedBuffer(all, stride);
    let firstAttr: THREE.InterleavedBufferAttribute | null = null;
    for (const { base, refs } of parts) {
      for (const { g, name, attr } of refs) {
        const off = (attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute ? (attr as THREE.InterleavedBufferAttribute).offset : 0;
        const next = new THREE.InterleavedBufferAttribute(buf, attr.itemSize, base + off, attr.normalized);
        g.setAttribute(name, next);
        firstAttr ??= next;
      }
    }
    if (firstAttr) toRelease.push(firstAttr);
  }

  for (const { of, size, parts } of iHeaps.values()) {
    if (parts.length < 2) {
      for (const p of parts) if (p.g.index) toRelease.push(p.g.index);
      continue;
    }
    const all = new (of.constructor as new (n: number) => THREE.TypedArray)(size);
    const sharedIdx = new THREE.BufferAttribute(all, 1);
    for (const { g, array, base } of parts) {
      all.set(array, base);
      g.setIndex(sharedIdx);
      // Detaching the old buffer resets its length. Record the range first.
      g.setDrawRange(base, Math.min(g.drawRange.count, array.length));
      free(array);
    }
    toRelease.push(sharedIdx);
  }

  // The scan picker needs the original points, normals and indices. Its
  // colour is released after the shaper has taken its own slice.
  if (scans) for (const g of handledGeo) retainScan(g);
  else for (const a of toRelease) release(a);
}

/** One geometry for each chunk; they share their buffers. `last`: the page lets go of those once the graphics card has them. */
export function shapesOf(w: Welded, { layout, constants }: Result, last = true): THREE.BufferGeometry[] {
  const { arrays, index, chunks, shared, runs } = w;
  if (arrays[0] instanceof Uint16Array) {
    layout = layout.map(p => p.name === 'position' ? { ...p, stride: 4 } : p);
    layout.push({ name: 'aStreetTile', at: 0, size: 1, stride: 4, offset: 3, normalized: false });
  }
  if (painted.has(w)) {
    const normal = layout.find(p => p.name === 'normal')!;
    layout = [...layout, { name: 'aStreetPaintBits', at: normal.at, size: 1, stride: 4, offset: 3, normalized: false }];
  }
  const buffers = arrays.map((array, i) => shared?.buffers[i]?.buffer ?? new THREE.InterleavedBuffer(array, layout.find((l) => l.at === i)!.stride));
  const bases = arrays.map((_, i) => shared?.buffers[i]?.base ?? 0);
  const numbers = shared?.index?.buffer ?? new THREE.BufferAttribute(index, 1), first = shared?.index?.base ?? 0;
  let measured = 0;
  const shapes = chunks.map(({ corner, from, count, box }) => {
    const g = new THREE.BufferGeometry();
    for (const { name, at, size, stride, offset, normalized } of layout) g.setAttribute(name, new THREE.InterleavedBufferAttribute(buffers[at], size, bases[at] + corner * stride + offset, normalized));
    for (const { name, value } of constants) g.setAttribute(name, constant(...value));
    g.setIndex(numbers);
    g.setDrawRange(first + from, count);
    rememberPanes(g);
    if (runs) g.userData.runs = { all: runs, first: measured, many: runsIn(count), from: first + from, count } satisfies Runs;
    measured += runsIn(count);
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...box.slice(0, 3)), new THREE.Vector3(...box.slice(3)));
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    return g;
  });
  if (last && shapes.length) for (const a of [...Object.values(shapes[0].attributes), numbers]) if (!isConstant(a)) release(a);
  return shapes;
}

/** Workers that make shapes small, several at a time while the city loads. */
export class Shaper {
  /** corners in the workers' hands at the same time */
  private static readonly MOST = 6e6;
  private readonly waiting: Array<{ mesh: THREE.Mesh; size: number; cell: number; rights: Rights; done: (r: Result) => void; fail: (e: Error) => void }> = [];
  private readonly under = new Map<number, (typeof this.waiting)[number]>();
  private readonly idle: Worker[] = [];
  private load = 0;
  private count = 0;

  constructor() {
    const crew = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 4) - 1));
    for (let i = 0; i < crew; i++) {
      const worker = new Worker(new URL('./detail.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<Result>) => {
        const job = this.under.get(data.id)!;
        this.under.delete(data.id);
        this.load -= job.size;
        this.idle.push(worker);
        job.done(data);
        this.next();
      };
      worker.onerror = (e) => {
        const error = new Error(`shapes: ${e.message}`);
        for (const j of [...this.under.values(), ...this.waiting]) j.fail(error);
      };
      this.idle.push(worker);
    }
  }

  /** Unless its rights are `keep`, the mesh cannot be drawn until it gets the result. Its material must be final. */
  shape(mesh: THREE.Mesh, cell: number, rights: Rights): Promise<Result> {
    const { geometry: g } = mesh;
    if (rights !== 'keep' && g.getAttribute('uv') && !showsTexture(mesh.material as THREE.Material)) g.setAttribute('uv', constant(0, 0));
    return new Promise((done, fail) => {
      this.waiting.push({ mesh, size: g.getAttribute('position').count, cell, rights, done, fail });
      this.next();
    });
  }

  /** One worker stays for what comes later. */
  dismiss(): void {
    for (const w of this.idle.splice(1)) w.terminate();
  }

  private next(): void {
    const { waiting, idle } = this;
    while (waiting.length && idle.length && (!this.under.size || this.load + waiting[0].size < Shaper.MOST)) {
      const job = waiting.shift()!, id = this.count++;
      this.under.set(id, job);
      this.load += job.size;
      const task = taskFor(job.mesh, id, job.cell, job.rights);
      idle.pop()!.postMessage(task, [...new Set(task.parts.map((p) => p.array.buffer as ArrayBuffer)), ...(task.index ? [task.index.buffer as ArrayBuffer] : [])]);
    }
  }
}

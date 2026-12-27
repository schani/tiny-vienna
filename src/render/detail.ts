import * as THREE from 'three';
import type { Lod } from '../geometry/mergeStatic';
import { bufferOf, compact, countUses, isKept, release, strideOf } from './compact';
import { free } from './free';
import type { CoarseResult, CoarseTask, CutResult, CutTask, Tiles } from './detail.worker';
import { isConstant, reshape } from './programs';

/**
 * Draws only what the view needs. Close up, city-wide meshes are cut into tiles and instances outside the view are left out;
 * from afar, coarse twins stand in and things smaller than a pixel go. `userData.fine`: width in metres of the parts of a mesh.
 * `userData.lod`: see `Lod`.
 */

const TILE = 128;
/** instances are sorted by squares of this size */
const CELL = 48;
/** below this zoom the whole map is roughly in view */
export const FAR_ZOOM = 2.1;

/** Part of the map, as a test for things standing at x, z with radius r. */
export type Area = (x: number, z: number, r: number) => boolean;

export interface DetailView {
  zoom: number;
  /** only for its shadows */
  shade?: boolean;
  /** drawn pixels per metre */
  sharpness: number;
  /** changes with the area */
  key: string;
  inside: Area;
  /** leaves instances as they are */
  massesOnly?: boolean;
}

export interface Detail {
  /** Leaves visible what `v` needs. */
  select: (v: DetailView) => void;
  /** A late mesh: instanced ones join the rest, others are shown and hidden by their owner and get a coarse twin from afar. */
  adopt: (mesh: THREE.Mesh) => void;
  /** how many tiles and coarse twins have come from the worker so far */
  arrived: () => number;
}

interface Split {
  mesh: THREE.Mesh;
  tiles?: THREE.Object3D;
  coarse?: THREE.Object3D;
  guest?: boolean;
  lod?: Lod;
}

/** corners above which a mesh is cut into tiles; for lighter ones the extra draw calls cost more */
const HEAVY = 60000;
/** corners above which a mesh gets a coarse twin */
const DENSE = 6000;
/** metres that the coarse twin of a statue may leave out */
const STATUE = 0.3;

const isPlain = ({ geometry: g, material }: THREE.Mesh) =>
  !Array.isArray(material) && !g.index && !Object.keys(g.morphAttributes).length && !(g.getAttribute('position') as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute;

/** Draws a mesh in tiles that share its corners. */
function tiled(mesh: THREE.Mesh, { index, ranges }: NonNullable<Tiles>): THREE.Group {
  const group = new THREE.Group();
  group.name = `${mesh.name || 'mesh'}-tiles`;
  let left = ranges.length;
  for (const { from, to, box } of ranges) {
    const part = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(mesh.geometry.attributes)) part.setAttribute(name, a);
    part.setIndex(new THREE.BufferAttribute(index.subarray(from, to), 1));
    part.index!.onUpload(() => {
      (part.index as unknown as { array: null }).array = null;
      if (!--left) free(index);
    });
    part.boundingBox = new THREE.Box3(new THREE.Vector3(...box.slice(0, 3)), new THREE.Vector3(...box.slice(3)));
    part.boundingSphere = part.boundingBox.getBoundingSphere(new THREE.Sphere());
    group.add(twin(mesh, part));
  }
  return group;
}

const twin = (mesh: THREE.Mesh, geometry: THREE.BufferGeometry): THREE.Mesh => {
  const m = new THREE.Mesh(geometry, mesh.material);
  m.name = mesh.name;
  m.castShadow = mesh.castShadow;
  m.receiveShadow = mesh.receiveShadow;
  m.renderOrder = mesh.renderOrder;
  m.userData.moves = mesh.userData.moves;
  if (mesh.customDepthMaterial) m.customDepthMaterial = mesh.customDepthMaterial;
  m.matrixAutoUpdate = false;
  return m;
};

/** All instances of a mesh; the ones needed are packed to its front. */
class Swarm {
  private readonly parts: Array<{ attr: THREE.InstancedBufferAttribute; all: THREE.TypedArray; size: number }> = [];
  private readonly at: Float32Array;
  private readonly total: number;
  /** instances lie sorted by map cell: x, z, radius, first, last + 1 */
  private readonly cells: number[][];
  /** place of each original instance */
  private readonly where: Uint32Array;
  /** size in metres of the largest instance, and its second-longest side */
  readonly size: number;
  readonly girth: number;
  private shown = '';

  /** `source`: another swarm of the same instances, whose changes this one follows */
  constructor(readonly mesh: THREE.InstancedMesh, source?: Swarm) {
    mesh.frustumCulled = false;
    const attributes = [mesh.instanceMatrix, mesh.instanceColor, ...Object.values(mesh.geometry.attributes)].filter((a): a is THREE.InstancedBufferAttribute => !!(a as THREE.InstancedBufferAttribute)?.isInstancedBufferAttribute && !isConstant(a!));
    if (source) {
      this.total = source.total;
      this.at = source.at;
      this.cells = source.cells;
      this.where = source.where;
      this.size = source.size;
      this.girth = source.girth;
      this.parts.push({ attr: mesh.instanceMatrix, all: source.parts[0].all, size: 16 });
      return;
    }
    this.total = mesh.count;
    mesh.updateMatrixWorld(true);
    mesh.geometry.computeBoundingSphere();
    const s = mesh.geometry.boundingSphere!;
    mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox!.getSize(new THREE.Vector3());
    const scale = new THREE.Vector3();
    const m = new THREE.Matrix4();
    const c = new THREE.Vector3();
    const at = new Float32Array(this.total * 3);
    let size = 0, girth = 0;
    for (let i = 0; i < this.total; i++) {
      mesh.getMatrixAt(i, m);
      m.premultiply(mesh.matrixWorld);
      c.copy(s.center).applyMatrix4(m);
      const r = s.radius * m.getMaxScaleOnAxis();
      at.set([c.x, c.z, r], i * 3);
      size = Math.max(size, r * 2);
      scale.setFromMatrixScale(m).multiply(box);
      girth = Math.max(girth, scale.toArray().sort((a, b) => b - a)[1]);
    }
    this.size = size;
    this.girth = girth;
    const cellOf = Int32Array.from({ length: this.total }, (_, i) => Math.floor(at[i * 3] / CELL) * 4096 + Math.floor(at[i * 3 + 1] / CELL));
    const order = Uint32Array.from({ length: this.total }, (_, i) => i).sort((a, b) => cellOf[a] - cellOf[b]);
    this.where = new Uint32Array(this.total);
    order.forEach((i, k) => (this.where[i] = k));
    const sorted = <T extends THREE.TypedArray>(from: T, size: number): T => {
      const to = from.slice() as T;
      order.forEach((i, k) => {
        for (let j = 0; j < size; j++) to[k * size + j] = from[i * size + j];
      });
      return to;
    };
    this.at = sorted(at, 3);
    for (const attr of attributes) this.parts.push({ attr, all: sorted(attr.array as THREE.TypedArray, attr.itemSize), size: attr.itemSize });
    this.cells = [];
    for (let from = 0, to = 0; from < this.total; from = to) {
      const cell = cellOf[order[from]];
      while (to < this.total && cellOf[order[to]] === cell) to++;
      const x = (Math.floor(this.at[from * 3] / CELL) + 0.5) * CELL, z = (Math.floor(this.at[from * 3 + 1] / CELL) + 0.5) * CELL;
      let r = 0;
      for (let i = from; i < to; i++) r = Math.max(r, Math.hypot(this.at[i * 3] - x, this.at[i * 3 + 1] - z) + this.at[i * 3 + 2]);
      this.cells.push([x, z, r, from, to]);
    }
  }

  /** a change to one instance, by its original number */
  put(attr: THREE.InstancedBufferAttribute, i: number, v: { toArray: (a: number[], at: number) => unknown }): void {
    const part = this.parts.find((p) => p.attr === attr)!;
    v.toArray(part.all as unknown as number[], this.where[i] * part.size);
  }

  /** has to be packed anew */
  unpack(): void {
    this.shown = '';
  }

  pack(inside: Area, key: string): void {
    if (key === this.shown) return;
    this.shown = key;
    let n = 0;
    for (const [x, z, r, from, to] of this.cells) {
      if (!inside(x, z, r)) continue;
      for (let i = from; i < to; i++) {
        if (!inside(this.at[i * 3], this.at[i * 3 + 1], this.at[i * 3 + 2])) continue;
        for (const { attr, all, size } of this.parts) for (let k = 0; k < size; k++) attr.array[n * size + k] = all[i * size + k];
        n++;
      }
    }
    this.mesh.count = n;
    if (!n) return;
    for (const { attr, size } of this.parts) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, n * size);
      attr.needsUpdate = true;
    }
  }
}

const swarms = new WeakMap<THREE.InstancedMesh, Swarm>();

/** setMatrixAt and setColorAt for meshes whose instances get packed; followed by `repack` or a new selection */
export function moveInstance(mesh: THREE.InstancedMesh, i: number, m: THREE.Matrix4): void {
  const s = swarms.get(mesh);
  if (s) return s.put(mesh.instanceMatrix, i, m);
  mesh.setMatrixAt(i, m);
  mesh.instanceMatrix.needsUpdate = true;
}
export function tintInstance(mesh: THREE.InstancedMesh, i: number, c: THREE.Color): void {
  const s = swarms.get(mesh);
  if (s) return s.put(mesh.instanceColor!, i, c);
  mesh.setColorAt(i, c);
  mesh.instanceColor!.needsUpdate = true;
}

/** Shapes of an instanced mesh from zoom `close` on and from afar, and one between; may change at any time. */
const shapes = new WeakMap<THREE.InstancedMesh, { near: THREE.BufferGeometry; far: THREE.BufferGeometry; close: number; mid: THREE.BufferGeometry }>();
export const setShapes = (mesh: THREE.InstancedMesh, near: THREE.BufferGeometry, far: THREE.BufferGeometry, close = FAR_ZOOM, mid = far): void => {
  shapes.set(mesh, { near, far, close, mid });
  reshape(mesh, near);
};

/** Shows the instances and shapes that `v` needs. */
function choose(swarm: Swarm, v: DetailView, mesh = swarm.mesh): void {
  const isFar = v.zoom < FAR_ZOOM;
  const big = swarm.size * v.sharpness > (isFar ? 1.6 : 1.1) && (!isFar || swarm.girth * v.sharpness > 0.3);
  swarm.mesh.visible = big && !mesh.userData.off;
  const shape = shapes.get(mesh);
  if (shape) reshape(swarm.mesh, isFar ? shape.far : v.zoom < shape.close * (v.shade ? 3 : 1) ? shape.mid : shape.near);
  if (!swarm.mesh.visible) return;
  swarm.pack(v.inside, v.key);
  swarm.mesh.visible = swarm.mesh.count > 0;
}

/** Instances that move a little all the time and are drawn live; stand-ins cast their shadows into the still picture. */
export interface Grove {
  select: (v: DetailView) => void;
  /** instances have changed */
  repack: () => void;
  shades: { group: THREE.Group; select: (v: DetailView) => void };
}
export function createGrove(root: THREE.Object3D): Grove {
  const group = new THREE.Group();
  const pairs: Array<{ live: Swarm; shade?: Swarm }> = [];
  root.traverse((o) => {
    const mesh = o as THREE.InstancedMesh;
    if (!mesh.isInstancedMesh || !mesh.count) return;
    const live = new Swarm(mesh);
    swarms.set(mesh, live);
    if (!mesh.castShadow) return void pairs.push({ live });
    const twin = new THREE.InstancedMesh(mesh.geometry, mesh.material, mesh.count);
    twin.instanceColor = mesh.instanceColor;
    twin.castShadow = true;
    twin.customDepthMaterial = mesh.customDepthMaterial;
    group.add(twin);
    pairs.push({ live, shade: new Swarm(twin, live) });
  });
  return {
    select: (v) => pairs.forEach(({ live }) => choose(live, v)),
    repack: () => pairs.forEach(({ live, shade }) => (live.unpack(), shade?.unpack())),
    shades: { group, select: (v) => pairs.forEach(({ live, shade }) => shade && choose(shade, v, live.mesh)) },
  };
}

/** `roots`: everything that never moves, already in place; `cell`: metres that coarse twins may leave out. */
export function createDetail(roots: THREE.Object3D[], cell: number): Detail {
  const splits: Split[] = [];
  const flock: Swarm[] = [];
  const found: THREE.Mesh[] = [];
  const compacted = new Set<THREE.BufferGeometry>();
  for (const r of roots) r.traverse((o) => (o as THREE.Mesh).isMesh && found.push(o as THREE.Mesh));
  let top = roots[0];
  while (top.parent) top = top.parent;
  countUses(top);
  for (const mesh of found) {
    const inst = mesh as THREE.InstancedMesh;
    if (inst.isInstancedMesh) {
      // what always moves places its instances itself
      if (!inst.count || inst.userData.moves === 0) continue;
      const swarm = new Swarm(inst);
      flock.push(swarm);
      continue;
    }
    if (!compacted.has(mesh.geometry)) compact(mesh.geometry);
    compacted.add(mesh.geometry);
    if (isPlain(mesh) && mesh.geometry.getAttribute('position').count > (mesh.userData.lod ? 0 : DENSE)) splits.push({ mesh, lod: mesh.userData.lod });
  }
  // tiles and coarse twins come from a worker, tiles first: they save the most
  const heavy = splits.filter(({ mesh, lod }) => !lod && mesh.geometry.getAttribute('position').count > HEAVY);
  const waiting: Array<() => void> = [];
  let resting = true;
  const worker = new Worker(new URL('./detail.worker.ts', import.meta.url), { type: 'module' });
  const next = () => {
    const task = waiting.shift();
    resting = !task;
    task?.();
  };
  const order = (...tasks: Array<() => void>) => {
    waiting.push(...tasks);
    if (resting) next();
  };
  /** buffers with more than the positions; some hold two attributes */
  const buffers = (g: THREE.BufferGeometry) => [...new Set(Object.entries(g.attributes).filter(([n, a]) => n !== 'position' && !isConstant(a)).map(([, a]) => bufferOf(a)))];
  const cutTask = (s: Split) => () => {
    const position = (s.mesh.geometry.getAttribute('position').array as Float32Array).slice();
    worker.postMessage({ id: splits.indexOf(s), tile: TILE, position } satisfies CutTask, [position.buffer]);
  };
  const letGo = (g: THREE.BufferGeometry) => {
    if (!g.boundingSphere) g.computeBoundingSphere();
    for (const a of Object.values(g.attributes)) if (!isConstant(a) && !isKept(a)) release(a);
  };
  const coarseTask = (s: Split) => () => {
    const g = s.mesh.geometry;
    const at = g.getAttribute('position') as THREE.BufferAttribute;
    const position = { array: at.array.slice(), stride: strideOf(bufferOf(at)) };
    const others = buffers(g).map((b) => ({ array: b.array.slice(), stride: strideOf(b) }));
    const index = (g.index?.array.slice() ?? null) as CoarseTask['index'];
    const task = { id: splits.indexOf(s), cell: (s.guest ? Math.min(cell, STATUE) : cell) / s.mesh.matrixWorld.getMaxScaleOnAxis(), cutInto: TILE * 2, index, position, scale: at.normalized ? 1 / 32767 : 1, others };
    worker.postMessage(task satisfies CoarseTask, [position, ...others].map((o) => o.array.buffer as ArrayBuffer).concat(index ? [index.buffer as ArrayBuffer] : []));
    if (!s.guest) letGo(g);
  };
  const hang = ({ mesh }: Split, o: THREE.Object3D) => {
    o.visible = false;
    o.matrixAutoUpdate = false;
    o.matrix.copy(mesh.matrix);
    mesh.parent!.add(o);
    o.updateMatrixWorld(true);
    return o;
  };
  let arrivals = 0;
  worker.onmessage = (e: MessageEvent<CutResult | CoarseResult>) => {
    arrivals++;
    setTimeout(next);
    const s = splits[e.data.id];
    if ('tiles' in e.data) {
      if (e.data.tiles) s.tiles = hang(s, tiled(s.mesh, e.data.tiles));
      return;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(e.data.position, 3));
    const from = buffers(s.mesh.geometry);
    const to = e.data.others.map(({ array, stride }) => new THREE.InterleavedBuffer(array, stride));
    for (const [name, a] of Object.entries(s.mesh.geometry.attributes)) {
      if (isConstant(a)) g.setAttribute(name, a);
      else if (name !== 'position') g.setAttribute(name, new THREE.InterleavedBufferAttribute(to[from.indexOf(bufferOf(a))], a.itemSize, (a as THREE.InterleavedBufferAttribute).offset ?? 0, a.normalized));
    }
    g.computeBoundingSphere();
    for (const a of Object.values(g.attributes)) if (!isConstant(a)) release(a);
    const coarse = twin(s.mesh, g);
    s.coarse = hang(s, e.data.coarseTiles ? tiled(coarse, e.data.coarseTiles) : coarse);
  };
  worker.onerror = (err) => console.warn('No tiles and coarse meshes:', err.message);
  // versions for close views are never seen from afar
  for (const { mesh, lod } of splits) if (lod?.upTo) letGo(mesh.geometry);
  order(...heavy.map(cutTask), ...splits.filter((s) => !s.lod?.upTo).map(coarseTask));

  return {
    arrived: () => arrivals,
    adopt(mesh) {
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) return void flock.push(new Swarm(mesh as THREE.InstancedMesh));
      const s = { mesh, guest: true };
      splits.push(s);
      order(coarseTask(s));
    },
    select(v) {
      const isFar = v.zoom < FAR_ZOOM;
      for (const s of splits) {
        const pixel = v.shade ? Infinity : 1 / v.sharpness;
        const fine = s.mesh.userData.fine * v.sharpness < 1 || (!!s.lod && (pixel <= s.lod.over || pixel > (s.lod.upTo ?? Infinity)));
        if (s.tiles) s.tiles.visible = !isFar && !fine;
        if (s.coarse) s.coarse.visible = isFar && !fine && (!s.guest || s.mesh.visible);
        if (!s.guest) s.mesh.visible = !fine && (isFar ? !s.coarse : !s.tiles);
        else if (isFar && s.coarse) s.mesh.visible = false;
      }
      if (!v.massesOnly) for (const swarm of flock) choose(swarm, v);
    },
  };
}

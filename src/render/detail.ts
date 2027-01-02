import { boxEdge, coarsePiece, kerbBand, type StreetEye } from './streetView';
import * as THREE from 'three';
import type { Lod } from '../geometry/mergeStatic';
import { breath, due } from './breath';
import { compact, countUses, release } from './compact';
import { packPaint } from './tints';
import { onGrid } from './streetGrid';
import { free } from './free';
import { disposeScan, isDense, pool, poolStatic, retainScan, shapesOf, sketch, type Shaper } from './shapes';
import type { Result, Welded } from './weld';
import { isConstant, reshape } from './programs';
import { meshWorldBox } from './shadowPlan';

/**
 * Draws only what the view needs. Close up, city-wide meshes are cut into tiles and instances outside the view are left out;
 * from afar, coarse twins stand in and things smaller than a pixel go. `userData.fine`: width in metres of the parts of a mesh.
 * `userData.lod`: see `Lod`.
 */

/** instances are sorted by squares of this size */
const CELL = 48;
/** below this zoom the whole map is roughly in view */
export const FAR_ZOOM = 2.1;

/** Part of the map, as a test for things standing at x, z with radius r; `top`: their height, if it is known; `cell`: asks whether anything within `r` may lie inside, not for one thing of that size. */
export type Area = (x: number, z: number, r: number, top?: number, cell?: boolean) => boolean;

/** a disc on the ground */
export interface Ring { x: number; z: number; r: number }
export interface DetailView {
  /** Keep the supplied statue scans across both street shadow cameras. */
  street?: boolean;
  walk?: StreetEye;
  zoom: number;
  /** only for its shadows */
  shade?: boolean;
  /** drawn pixels per metre */
  sharpness: number;
  /** dots of the map per metre, if it is for shadows */
  texels?: number;
  /** changes with the area */
  key: string;
  inside: Area;
  /** leaves instances as they are */
  massesOnly?: boolean;
  /** updates only instanced swarms, leaving static splits untouched */
  swarmsOnly?: boolean;
  /** pass each instance's world top (y + r) to `inside` (for on-foot horizon culling) */
  withTop?: boolean;
  /** trees in here sway and cast their shadows anew in every frame, see `sway` */
  swaying?: Ring;
}

export interface Detail {
  /** Leaves visible what `v` needs. */
  select: (v: DetailView) => void;
  /**
   * What waves in the wind (`loose`) is drawn live over the finished picture, while another picture may be in the making that has everything
   * in its coarse shape, or only what stands in one strip of the map. Shows `loose` as `v` needs it; the result puts it back for the picture.
   */
  lend: (loose: THREE.Mesh[], v: DetailView) => () => void;
  /** Another part of the city, in place: its shapes are finished, and the fine ones may still be to come. */
  take: (root: THREE.Object3D) => void;
  /** The fine shapes of one or more pieces have come, in the order of their meshes; `send` may take a while. */
  furnish: (batch: Array<{ piece: string; fine: Welded[] }>, send: (meshes: THREE.Mesh[]) => Promise<void>) => Promise<void>;
  /** Lets go of the fine shapes of a piece; the coarse ones stand in for them. The meshes that had them. */
  strip: (piece: string) => THREE.Mesh[];
  /** Takes a mesh away for good. */
  discard: (mesh: THREE.Mesh) => void;
  /** Takes meshes away that came by `adopt` or are none of its own, with their coarse twins. */
  release: (meshes: THREE.Mesh[]) => void;
  /** Gives back the memory of what was let go; not while a picture is being painted. */
  sweep: () => void;
  /** A late mesh: instanced ones join the rest, others are shown and hidden by their owner and get a coarse twin from afar. */
  adopt: (meshes: THREE.Mesh[]) => void;
  /** how many shapes have come from the workers so far */
  arrived: () => number;
  /** how many late or detached shapes were dropped before being attached */
  dropped: () => number;
  /** the city can be drawn */
  ready: Promise<void>;
}

interface Building { box: THREE.Box3; sum: number; area: number; error: number; coarse: boolean; edge: number; eye?: StreetEye }
interface KerbStep { box: THREE.Box3; far: boolean; gone: boolean; eye?: StreetEye }
interface Split {
  mesh: THREE.Mesh;
  /** what is drawn close up and from afar */
  near: THREE.Mesh[];
  far: THREE.Mesh[];
  guest?: boolean;
  building?: Building;
  kerb?: KerbStep;
  lod?: Lod;
  /** what is needed to show the fine shape once it comes */
  plan?: Result;
  /** the block whose levels stand in for each other */
  steps?: string;
  /** the piece this mesh belongs to, if furnished later */
  piece?: string;
  /** taken out by discard/release or detached from its parent */
  dead?: boolean;
}

/** metres that the coarse twin of a statue may leave out */
const STATUE = 0.3;

const twin = (mesh: THREE.Mesh, geometry: THREE.BufferGeometry): THREE.Mesh => {
  const m = new THREE.Mesh(geometry, mesh.material);
  m.name = mesh.name;
  m.castShadow = mesh.castShadow;
  m.receiveShadow = mesh.receiveShadow;
  m.renderOrder = mesh.renderOrder;
  m.userData.moves = mesh.userData.moves;
  if (mesh.customDepthMaterial) m.customDepthMaterial = mesh.customDepthMaterial;
  m.matrixAutoUpdate = false;
  m.matrix.copy(mesh.matrix);
  mesh.parent!.add(m);
  m.updateMatrixWorld(true);
  return m;
};

/** All shapes of a mesh read the numbers of its buildings where they are packed. Several meshes may have a coarse shape in common, so each gets its own view of it. */
function renumber(mesh: THREE.InstancedMesh): void {
  const ids = mesh.geometry.getAttribute('aBld'), all = shapes.get(mesh);
  if (!all || !ids || isConstant(ids)) return;
  for (const k of ['near', 'mid', 'far', 'walk'] as const) {
    const g = all[k];
    if (!g || g === mesh.geometry) continue;
    const own = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) own.setAttribute(name, a);
    own.setAttribute('aBld', ids);
    all[k] = Object.assign(own, { index: g.index, groups: g.groups, boundingSphere: g.boundingSphere, boundingBox: g.boundingBox });
  }
}

/** All instances of a mesh; the ones needed are packed to its front. */
class Swarm {
  /** `to`: where the ones needed go, every `stride` numbers from `base` on */
  private readonly parts: Array<{ attr: THREE.InstancedBufferAttribute; all: THREE.TypedArray; size: number; to: THREE.TypedArray; base: number; stride: number }> = [];
  /** once the instances of many meshes share a buffer */
  private heap: { data: THREE.InstancedInterleavedBuffer; base: number } | null = null;
  private readonly at: Float32Array;
  private readonly total: number;
  /** instances lie sorted by map cell: x, z, radius, first, last + 1 */
  private readonly cells: number[][];
  /** place of each original instance (only allocated for mutable grove swarms) */
  private readonly where: Uint32Array | null;
  /** size in metres of the largest instance, and its second-longest side */
  readonly size: number;
  readonly girth: number;
  private shown = '';

  /** `source`: another swarm of the same instances, whose changes this one follows */
  constructor(readonly mesh: THREE.InstancedMesh, source?: Swarm, mutable = false) {
    mesh.frustumCulled = false;
    const attributes = [mesh.instanceMatrix, mesh.instanceColor, ...Object.values(mesh.geometry.attributes)].filter((a): a is THREE.InstancedBufferAttribute => !!(a as THREE.InstancedBufferAttribute)?.isInstancedBufferAttribute && !isConstant(a!));
    if (source) {
      this.total = source.total;
      this.at = source.at;
      this.cells = source.cells;
      this.where = source.where;
      this.size = source.size;
      this.girth = source.girth;
      this.parts.push({ attr: mesh.instanceMatrix, all: source.parts[0].all, size: 16, to: mesh.instanceMatrix.array, base: 0, stride: 16 });
      const color = source.parts.find((p) => p.attr === source.mesh.instanceColor), own = mesh.instanceColor;
      if (color && own) this.parts.push({ attr: own, all: color.all, size: 3, to: own.array, base: 0, stride: 3 });
      return;
    }
    renumber(mesh);
    this.total = mesh.count;
    mesh.updateMatrixWorld(true);
    // those from the workers come with their measures
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    const s = mesh.geometry.boundingSphere!;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox!.getSize(new THREE.Vector3());
    const scale = new THREE.Vector3();
    const m = new THREE.Matrix4();
    const c = new THREE.Vector3();
    const at = new Float32Array(this.total * 4);
    let size = 0, girth = 0;
    for (let i = 0; i < this.total; i++) {
      mesh.getMatrixAt(i, m);
      m.premultiply(mesh.matrixWorld);
      c.copy(s.center).applyMatrix4(m);
      const r = s.radius * m.getMaxScaleOnAxis();
      at[i * 4] = c.x;
      at[i * 4 + 1] = c.z;
      at[i * 4 + 2] = r;
      at[i * 4 + 3] = c.y + r;
      size = Math.max(size, r * 2);
      scale.setFromMatrixScale(m).multiply(box);
      const { x, y, z } = scale;
      girth = Math.max(girth, x + y + z - Math.max(x, y, z) - Math.min(x, y, z));
    }
    this.size = size;
    this.girth = girth;
    const cellOf = Int32Array.from({ length: this.total }, (_, i) => Math.floor(at[i * 4] / CELL) * 4096 + Math.floor(at[i * 4 + 1] / CELL));
    const order = Uint32Array.from({ length: this.total }, (_, i) => i).sort((a, b) => cellOf[a] - cellOf[b]);
    if (mutable) {
      this.where = new Uint32Array(this.total);
      order.forEach((i, k) => (this.where![i] = k));
    } else this.where = null;
    const sorted = <T extends THREE.TypedArray>(from: T, size: number): T => {
      const to = from.slice() as T;
      order.forEach((i, k) => {
        for (let j = 0; j < size; j++) to[k * size + j] = from[i * size + j];
      });
      return to;
    };
    this.at = sorted(at, 4);
    for (const attr of attributes) this.parts.push({ attr, all: sorted(attr.array as THREE.TypedArray, attr.itemSize), size: attr.itemSize, to: attr.array, base: 0, stride: attr.itemSize });
    this.cells = [];
    for (let from = 0, to = 0; from < this.total; from = to) {
      const cell = cellOf[order[from]];
      while (to < this.total && cellOf[order[to]] === cell) to++;
      const x = (Math.floor(this.at[from * 4] / CELL) + 0.5) * CELL, z = (Math.floor(this.at[from * 4 + 1] / CELL) + 0.5) * CELL;
      let r = 0;
      for (let i = from; i < to; i++) r = Math.max(r, Math.hypot(this.at[i * 4] - x, this.at[i * 4 + 1] - z) + this.at[i * 4 + 2]);
      this.cells.push([x, z, r, from, to]);
    }
  }

  /**
   * Puts the instances of many meshes into one buffer: graphics drivers give every buffer 16 kB or more, and the houses alone have
   * thousands of meshes with a few chimneys or lamps each.
   */
  static bundle(list: Swarm[]): void {
    const groups = new Map<number, Swarm[]>();
    for (const s of list) {
      const { mesh, parts } = s;
      const own = [mesh.instanceMatrix, mesh.instanceColor, mesh.geometry.getAttribute('aBld')];
      if (!parts.every(({ attr }) => own.includes(attr) && attr.array instanceof Float32Array && attr.meshPerAttribute === 1)) continue;
      const hasColor = parts.some((p) => p.attr === mesh.instanceColor);
      const hasBld = parts.some((p) => p.attr === mesh.geometry.getAttribute('aBld'));
      const mask = (hasColor ? 1 : 0) | (hasBld ? 2 : 0);
      const g = groups.get(mask);
      if (g) g.push(s);
      else groups.set(mask, [s]);
    }
    for (const [mask, fit] of groups) {
      if (fit.length < 2) continue;
      const hasColor = !!(mask & 1), hasBld = !!(mask & 2);
      const each = 16 + (hasColor ? 3 : 0) + (hasBld ? 1 : 0);
      const data = new THREE.InstancedInterleavedBuffer(new Float32Array(fit.reduce((n, s) => n + s.total, 0) * each), each);
      data.setUsage(THREE.DynamicDrawUsage);
      let base = 0;
      for (const s of fit) {
        const { mesh } = s;
        for (const p of s.parts) {
          const isMat = p.attr === mesh.instanceMatrix, isCol = p.attr === mesh.instanceColor;
          const size = isMat ? 16 : isCol ? 3 : 1;
          const off = isMat ? 0 : isCol ? 16 : hasColor ? 19 : 16;
          const at = base + off;
          const attr = new THREE.InterleavedBufferAttribute(data, size, at) as unknown as THREE.InstancedBufferAttribute;
          if (isMat) mesh.instanceMatrix = attr;
          else if (isCol) mesh.instanceColor = attr;
          else {
            mesh.geometry.setAttribute('aBld', attr);
            renumber(mesh);
          }
          const oldTo = p.to;
          Object.assign(p, { attr, to: data.array, base: at, stride: each });
          if (oldTo !== p.all) free(oldTo);
        }
        s.heap = { data, base };
        base += s.total * each;
      }
    }
  }

  /** a change to one instance, by its original number */
  put(attr: THREE.InstancedBufferAttribute, i: number, v: { toArray: (a: number[], at: number) => unknown }): void {
    const part = this.parts.find((p) => p.attr === attr)!;
    v.toArray(part.all as unknown as number[], this.where![i] * part.size);
  }

  /** has to be packed anew */
  unpack(): void {
    this.shown = '';
  }

  pack(inside: Area, key: string, withTop = false): void {
    if (key === this.shown) return;
    this.shown = key;
    const { at } = this;
    let n = 0;
    for (const [x, z, r, from, to] of this.cells) {
      if (!inside(x, z, r, undefined, true)) continue;
      for (let i = from; i < to; i++) {
        const o = i * 4;
        if (!inside(at[o], at[o + 1], at[o + 2], withTop ? at[o + 3] : undefined)) continue;
        for (const { to, base, stride, all, size } of this.parts) for (let k = 0; k < size; k++) to[base + n * stride + k] = all[i * size + k];
        n++;
      }
    }
    this.mesh.count = n;
    if (!n) return;
    if (this.heap) {
      const { data, base } = this.heap;
      data.addUpdateRange(base, n * data.stride);
      data.needsUpdate = true;
      return;
    }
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

/** Shapes of an instanced mesh from zoom `close` on and from afar, and one between; may change at any time. `walk`: the shape that will do for who walks at least `from` metres away. */
interface Shapes { near: THREE.BufferGeometry; far: THREE.BufferGeometry; close: number; mid: THREE.BufferGeometry; walk?: THREE.BufferGeometry; from: number }
const shapes = new WeakMap<THREE.InstancedMesh, Shapes>();
export const setShapes = (mesh: THREE.InstancedMesh, near: THREE.BufferGeometry, far: THREE.BufferGeometry, close = FAR_ZOOM, mid = far, walk?: THREE.BufferGeometry, from = 0): void => {
  shapes.set(mesh, { near, far, close, mid, walk, from });
  reshape(mesh, near);
};

export const shapesIn = (mesh: THREE.Object3D) => shapes.get(mesh as THREE.InstancedMesh);

const distants = new WeakMap<THREE.InstancedMesh, THREE.InstancedMesh>();
/** The same instances in the shape for those at least `from` metres away from who walks; null if there is none, or if the mesh shows another one than its finest now. */
export function distant(mesh: THREE.InstancedMesh): { mesh: THREE.InstancedMesh; from: number } | null {
  const s = shapes.get(mesh), { walk } = s ?? {};
  if (!s || !walk || mesh.geometry !== s.near) return null;
  for (const [name, a] of Object.entries(s.near.attributes)) if (isConstant(a) && !walk.getAttribute(name)) walk.setAttribute(name, a);
  let d = distants.get(mesh);
  // everything but the shape is read from the mesh itself, as it is at that moment
  if (!d) distants.set(mesh, (d = Object.create(mesh, { geometry: { get: () => shapes.get(mesh)!.walk } }) as THREE.InstancedMesh));
  return { mesh: d, from: s.from };
}

/** Shows the instances and shapes that `v` needs. */
function choose(swarm: Swarm, v: DetailView, mesh = swarm.mesh): void {
  const isFar = v.zoom < FAR_ZOOM;
  const big = swarm.size * v.sharpness > (isFar ? 1.6 : 1.1) && (!isFar || swarm.girth * v.sharpness > 0.3);
  swarm.mesh.visible = big && !mesh.userData.off;
  const shape = shapes.get(mesh);
  if (shape) reshape(swarm.mesh, isFar ? shape.far : v.zoom < shape.close * (v.shade ? 3 : 1) ? shape.mid : shape.near);
  if (!swarm.mesh.visible) return;
  swarm.pack(v.inside, v.key, v.withTop);
  swarm.mesh.visible = swarm.mesh.count > 0;
}

/** Chooses by itself what a picture needs of it, see geometry/flora/field.ts; `shades` cast its shadows. */
interface Chooser { shades: THREE.Group; behold: (see: Area | null) => void; select: (v: DetailView) => void; sway: (ring: Ring, texels: number) => THREE.Mesh[]; stir: () => void }

/** Instances that move a little all the time and are drawn live; stand-ins cast their shadows into the still picture. */
export interface Grove {
  select: (v: DetailView) => void;
  /** Trees that choose for themselves are drawn only where `see` says so, for instance not behind houses; null: wherever the picture shows them. To be told when that changes. */
  behold: (see: Area | null) => void;
  /** instances have changed */
  repack: () => void;
  shades: { group: THREE.Group; select: (v: DetailView) => void; /** what casts the shadows of the trees in there as they bend now; to be hidden again afterwards */ sway: (ring: Ring, texels: number) => THREE.Mesh[] };
}
export function createGrove(root: THREE.Object3D): Grove {
  const group = new THREE.Group();
  const pairs: Array<{ live: Swarm; shade?: Swarm }> = [];
  const fields: Chooser[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.InstancedMesh, field = o as unknown as Chooser;
    if (field.shades) {
      fields.push(field);
      group.add(...field.shades.children);
    }
    if (!mesh.isInstancedMesh || !mesh.count) return;
    const live = new Swarm(mesh, undefined, true);
    swarms.set(mesh, live);
    if (!mesh.castShadow) return void pairs.push({ live });
    const twin = new THREE.InstancedMesh(mesh.geometry, mesh.material, mesh.count);
    // packed by itself, as its matrices are
    twin.instanceColor = mesh.instanceColor && new THREE.InstancedBufferAttribute((mesh.instanceColor.array as Float32Array).slice(), 3);
    twin.castShadow = true;
    twin.customDepthMaterial = mesh.customDepthMaterial;
    twin.onBeforeShadow = mesh.onBeforeShadow;
    group.add(twin);
    pairs.push({ live, shade: new Swarm(twin, live) });
  });
  return {
    select: (v) => pairs.forEach(({ live }) => choose(live, v)),
    behold: (see) => fields.forEach((f) => f.behold(see)),
    repack() {
      pairs.forEach(({ live, shade }) => (live.unpack(), shade?.unpack()));
      fields.forEach((f) => f.stir());
    },
    shades: {
      group,
      select(v) {
        pairs.forEach(({ live, shade }) => shade && choose(shade, v, live.mesh));
        fields.forEach((f) => f.select(v));
      },
      sway: (ring, texels) => fields.flatMap((f) => f.sway(ring, texels)),
    },
  };
}

/** `roots`: everything that never moves, already in place, some with their `userData.shape` or a promise of it; `cell`: metres that coarse twins may leave out. */
export function createDetail(roots: THREE.Object3D[], cell: number, shaper: Shaper, changed?: (root: THREE.Object3D | null) => void, onArrive?: (box: THREE.Box3 | null) => void): Detail {
  const splits: Split[] = [];
  const byMesh = new Map<THREE.Mesh, Split>();
  const flock: Swarm[] = [];
  /** the view the instances were chosen for last, and what `lend` found */
  let last: DetailView | null = null;
  const lent: { loose: THREE.Mesh[] | null; swarms: Swarm[]; meshes: Array<readonly [THREE.Mesh, THREE.Mesh]> } = { loose: null, swarms: [], meshes: [] };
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
    if (mesh.userData.shape || isDense(mesh)) {
      const s: Split = { mesh, near: [mesh], far: [], lod: mesh.userData.lod };
      splits.push(s);
      byMesh.set(mesh, s);
    } else if (!compacted.has(mesh.geometry)) compact(mesh.geometry);
    compacted.add(mesh.geometry);
  }
  let arrivals = 0, dropped = 0;
  /** those for close views that come and go, the finest first */
  const levels: Split[] = [];
  /** the meshes of a piece, by their number in it */
  const pieces = new Map<string, Split[]>();
  const trash: THREE.BufferGeometry[] = [];
  const scans = new WeakSet<THREE.BufferGeometry>();
  const freeWelded = (w: Welded | null | undefined) => {
    if (!w) return;
    for (const a of w.arrays) free(a);
    free(w.index);
    if (w.runs) free(w.runs);
    if (w.copies) {
      free(w.copies.matrix);
      if (w.copies.color) free(w.copies.color);
    }
  };
  const freeResult = (r: Result) => {
    freeWelded(r.near);
    freeWelded(r.coarse);
  };
  const alive = (s: Split) => !s.dead && !!s.mesh.parent;
  const retire = (s: Split) => {
    if (s.dead) return;
    s.dead = true;
    byMesh.delete(s.mesh);
    const si = splits.indexOf(s);
    if (si >= 0) splits.splice(si, 1);
    const li = levels.indexOf(s);
    if (li >= 0) levels.splice(li, 1);
    if (s.piece) {
      const own = pieces.get(s.piece);
      if (own && own.every((o) => !o || o.dead)) pieces.delete(s.piece);
    }
    if (!s.guest) lent.loose = null;
  };
  const dropResult = (s: Split, r: Result) => {
    retire(s);
    freeResult(r);
    dropped++;
  };
  const pack = (mesh: THREE.Mesh, w: Welded | null, result: Result) => {
    if (!w || !(mesh.material as THREE.MeshStandardMaterial).isMeshStandardMaterial || mesh.userData.moves || mesh.matrixWorld.getMaxScaleOnAxis() > 2) return;
    packPaint(w, result.layout);
    onGrid(w, result.layout);
  };
  const made = (s: Split, w: Welded | null, result: Result) => {
    const shapes = w ? shapesOf(w, result) : [];
    if (w?.copies) {
      const m = s.mesh as THREE.InstancedMesh;
      m.instanceMatrix = new THREE.InstancedBufferAttribute(w.copies.matrix, 16);
      m.instanceColor = w.copies.color ? new THREE.InstancedBufferAttribute(w.copies.color, 3) : null;
      m.count = m.instanceMatrix.count;
      m.boundingBox = m.boundingSphere = null;
    }
    for (const [name, a] of Object.entries(s.mesh.geometry.attributes)) if (isConstant(a)) for (const g of shapes) g.setAttribute(name, a);
    return shapes;
  };
  const show = (s: Split, shapes: THREE.BufferGeometry[]) => {
    const [first, ...more] = shapes;
    if (!first) return;
    if (!alive(s)) {
      retire(s);
      trash.push(...shapes);
      dropped++;
      return;
    }
    changed?.(s.mesh.parent);
    s.mesh.geometry = first;
    s.near = [s.mesh, ...more.map((g) => twin(s.mesh, g))];
  };
  const tmpArriveBox = new THREE.Box3();
  const notifyBounds = (items: Split[]) => {
    if (!onArrive || !items.length) return;
    const merged = new THREE.Box3();
    let unknown = false;
    for (let i = 0; i < items.length; i++) {
      const s = items[i];
      if (s.building && !s.building.box.isEmpty()) {
        merged.union(s.building.box);
        continue;
      }
      const list = s.near.length ? s.near : [s.mesh];
      for (let j = 0; j < list.length; j++) {
        const res = meshWorldBox(list[j], tmpArriveBox);
        if (res === 'unknown') unknown = true;
        else if (res === 'ok') merged.union(tmpArriveBox);
      }
    }
    onArrive(unknown || merged.isEmpty() ? null : merged);
  };
  const arrive = (s: Split, result: Result) => {
    if (!alive(s)) {
      dropResult(s, result);
      return;
    }
    arrivals++;
    s.far = made(s, result.coarse, result).map((g) => twin(s.mesh, g));
    for (const m of s.far) m.visible = false;
    show(s, made(s, result.near, result));
  };
  const size = ({ mesh }: Split) => mesh.geometry.getAttribute('position').count;
  const ready = Promise.all(
    splits.sort((a, b) => size(b) - size(a)).map(async (s) => {
      const { userData } = s.mesh;
      const shape = (userData.shape as Result | Promise<Result> | undefined) ?? shaper.shape(s.mesh, cell, 'shared');
      delete userData.shape;
      const result = await shape;
      if (!alive(s)) dropResult(s, result);
      else {
        arrive(s, result);
        notifyBounds([s]);
      }
    })
  ).then(() => shaper.dismiss());

  return {
    ready,
    arrived: () => arrivals,
    dropped: () => dropped,
    take(root) {
      countUses(root);
      const list: THREE.Mesh[] = [];
      root.traverse((o) => (o as THREE.Mesh).isMesh && list.push(o as THREE.Mesh));
      const results = list.flatMap((m) => {
        const shape = m.userData.shape as Result | undefined;
        if (!shape) return [];
        pack(m, shape.near, shape);
        pack(m, shape.coarse, shape);
        return shape;
      });
      pool([...results.map((r) => r.near), ...results.map((r) => r.coarse)], [...results, ...results]);
      const swarms: Swarm[] = [];
      const plain: THREE.Mesh[] = [];
      const buildings = new Map<string, Building>(), kerbs = new Map<string, KerbStep>(), bounds = new THREE.Box3();
      for (const mesh of list) {
        if ((mesh as THREE.InstancedMesh).isInstancedMesh && !mesh.userData.copies) {
          if ((mesh as THREE.InstancedMesh).count && mesh.userData.moves !== 0) swarms.push(new Swarm(mesh as THREE.InstancedMesh));
          continue;
        }
        const { shape, piece } = mesh.userData as { shape?: Result; piece?: [string, number] };
        if (!shape) {
          compact(mesh.geometry);
          plain.push(mesh);
          continue;
        }
        const s: Split = { mesh, near: piece ? [] : [mesh], far: [], lod: mesh.userData.lod, steps: mesh.userData.steps, piece: piece?.[0] };
        delete mesh.userData.shape;
        if (!alive(s)) {
          dropResult(s, shape);
          continue;
        }
        if (mesh.name === 'curbs' && s.steps && s.lod) {
          const k = kerbs.get(s.steps) ?? { box: new THREE.Box3(), far: false, gone: false };
          kerbs.set(s.steps, k);
          s.kerb = k;
          for (const w of [shape.near, shape.coarse]) if (w) for (const chunk of w.chunks) k.box.union(bounds.setFromArray(chunk.box).applyMatrix4(mesh.matrixWorld));
        }
        if (piece) {
          const own = pieces.get(piece[0]) ?? [];
          own[piece[1]] = s;
          if (shape.area && shape.coarse) {
            const building = buildings.get(piece[0]) ?? { box: new THREE.Box3(), area: 0, sum: 0, error: 0, coarse: false, edge: 0 };
            buildings.set(piece[0], building);
            s.building = building;
            const scale = mesh.matrixWorld.getMaxScaleOnAxis(), area = shape.area * scale ** 2;
            building.sum += area * ((shape.error ?? 0) * scale) ** 2;
            building.area += area;
            for (const chunk of shape.coarse.chunks) building.box.union(bounds.setFromArray(chunk.box).applyMatrix4(mesh.matrixWorld));
          }
          pieces.set(piece[0], own);
          s.plan = { ...shape, near: null, coarse: null };
          mesh.visible = false;
          if (s.lod?.upTo) levels.push(s);
        }
        arrive(s, shape);
        splits.push(s);
        byMesh.set(mesh, s);
      }
      for (const b of buildings.values()) b.error = Math.sqrt(b.sum / b.area);
      if (plain.length) poolStatic(plain);
      Swarm.bundle(swarms);
      flock.push(...swarms);
    },
    async furnish(batch, send) {
      const ready: Array<[Split, THREE.BufferGeometry[]]> = [];
      for (const { piece, fine } of batch) {
        if (ready.length && due()) await breath();
        const own = pieces.get(piece);
        if (!own?.length) {
          for (const w of fine) freeWelded(w);
          dropped += fine.length;
          continue;
        }
        const live: Array<{ s: Split; w: Welded }> = [];
        for (let i = 0; i < fine.length; i++) {
          const s = own[i], w = fine[i];
          if (!s || !alive(s)) {
            if (s) retire(s);
            freeWelded(w);
            dropped++;
            continue;
          }
          pack(s.mesh, w, s.plan!);
          live.push({ s, w });
        }
        if (!live.length) continue;
        pool(live.map(({ w }) => w), live.map(({ s }) => s.plan!));
        for (const { s, w } of live) ready.push([s, made(s, w, s.plan!)]);
      }
      if (!ready.length) return;
      await send(ready.flatMap(([s, shapes]) => shapes.map((g) => new THREE.Mesh(g, s.mesh.material))));
      arrivals++;
      const shown: Split[] = [];
      for (const [s, shapes] of ready) {
        if (!alive(s)) {
          retire(s);
          trash.push(...shapes);
          dropped++;
        } else if (!s.near.length) {
          show(s, shapes);
          shown.push(s);
        } else trash.push(...shapes);
      }
      notifyBounds(shown);
    },
    strip(piece) {
      const had: THREE.Mesh[] = [];
      for (const s of pieces.get(piece) ?? []) {
        if (!s || !alive(s) || !s.near.length) continue;
        const [first, ...more] = s.near.map((m) => m.geometry);
        trash.push(first, ...more);
        had.push(...s.near);
        changed?.(s.mesh.parent);
        if (s.mesh.userData.copies) {
          const m = s.mesh as THREE.InstancedMesh;
          m.dispose();
          m.count = 0;
          m.instanceColor = null;
          m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(), 16);
        }
        const none = sketch(s.plan!);
        for (const [name, a] of Object.entries(first.attributes)) if (isConstant(a)) none.setAttribute(name, a);
        // a finished picture may still have them on its list of what moves
        for (const m of s.near) m.geometry = none;
        for (const m of s.near.slice(1)) m.removeFromParent();
        s.mesh.visible = false;
        s.near = [];
      }
      if (had.length) arrivals++;
      return had;
    },
    discard(mesh) {
      const s = byMesh.get(mesh);
      if (s) {
        retire(s);
        for (const m of s.far) this.discard(m);
        for (const m of s.near) if (m !== s.mesh) this.discard(m);
        s.far = [];
        s.near = [];
      }
      changed?.(mesh.parent);
      mesh.removeFromParent();
      trash.push(mesh.geometry);
    },
    sweep() {
      for (const g of trash.splice(0)) {
        // the constants belong to others as well
        for (const [name, a] of Object.entries(g.attributes)) if (isConstant(a)) g.deleteAttribute(name);
        if (scans.has(g)) disposeScan(g);
        else g.dispose();
      }
    },
    adopt(meshes) {
      const seen = new Set<THREE.Mesh>();
      const guests = meshes.filter(mesh => {
        if (!mesh.parent || byMesh.has(mesh) || seen.has(mesh)) {
          dropped++;
          return false;
        }
        seen.add(mesh);
        if (!(mesh as THREE.InstancedMesh).isInstancedMesh) return true;
        flock.push(new Swarm(mesh as THREE.InstancedMesh));
        return false;
      });
      // Small batches bound both the lifetime of a shared page and the wait
      // for its last coarse shape. The original remains available throughout.
      for (let i = 0; i < guests.length; i += 24) {
        const batch = guests.slice(i, i + 24);
        poolStatic(batch, true);
        const jobs = batch.map(mesh => {
          scans.add(mesh.geometry);
          const s: Split = { mesh, near: [], far: [], guest: true };
          splits.push(s);
          byMesh.set(mesh, s);
          return shaper.shape(mesh, Math.min(cell, STATUE), 'keep').then(
            r => ({ s, r: r as Result | null }),
            () => ({ s, r: null as Result | null })
          );
        });
        void Promise.all(jobs).then(done => {
          const active: Array<{ s: Split; r: Result }> = [];
          for (const { s, r } of done) {
            if (!r) {
              retire(s);
              dropped++;
            } else if (!alive(s)) {
              dropResult(s, r);
            } else {
              active.push({ s, r });
            }
          }
          if (!active.length) return;
          pool(active.map(({ r }) => r.coarse), active.map(({ r }) => r));
          const arrived: Split[] = [];
          for (const { s, r } of active) {
            if (!alive(s)) {
              dropResult(s, r);
              continue;
            }
            arrive(s, r);
            arrived.push(s);
            for (const m of s.far) {
              scans.add(m.geometry);
              retainScan(m.geometry);
            }
            const col = s.mesh.geometry.getAttribute('color');
            if (col) release(col);
            const nor = s.mesh.geometry.getAttribute('normal');
            if (nor) release(nor);
          }
          notifyBounds(arrived);
        });
      }
    },
    release(meshes) {
      for (const m of new Set(meshes)) this.discard(m);
    },
    lend(loose, v) {
      if (lent.loose !== loose) {
        const all = new Set<THREE.Object3D>(loose);
        lent.loose = loose;
        lent.swarms = flock.filter(({ mesh }) => all.has(mesh));
        lent.meshes = splits.filter((s) => !s.guest).flatMap((s) => [...new Set([s.mesh, ...s.near, ...s.far])].filter((m) => all.has(m)).map((m) => [m, s.mesh] as const));
      }
      const { swarms: some, meshes } = lent, were = meshes.map(([m]) => m.visible), before = last;
      for (const swarm of some) choose(swarm, v);
      for (const [m, { userData }] of meshes) m.visible = !!m.parent && !userData.off;
      return () => {
        meshes.forEach(([m], i) => (m.visible = were[i]));
        if (before) for (const swarm of some) choose(swarm, before);
      };
    },
    select(v) {
      if (!v.massesOnly) last = v;
      if (!v.swarmsOnly) {
        const isFar = v.zoom < FAR_ZOOM, width = v.shade ? Infinity : 1 / v.sharpness;
        // where a level is still to come its block shows the next one
        const instead = new Map<string, number>();
        for (const { lod, near, steps, kerb } of levels.sort((a, b) => a.lod!.over - b.lod!.over)) {
          let base = width;
          if (kerb && v.walk && !kerb.box.isEmpty()) {
            if (kerb.eye !== v.walk) {
              kerb.eye = v.walk;
              Object.assign(kerb, kerbBand(kerb.box, kerb.far, kerb.gone, v.walk));
            }
            base = kerb.far ? 0.05 : 0.01;
          }
          const now = instead.get(steps!) ?? base;
          if (!near.length && now > lod!.over && now <= lod!.upTo!) instead.set(steps!, lod!.upTo! * 1.0001);
        }
        for (const s of splits) {
          const b = s.building;
          if (b && v.walk && b.eye !== v.walk) {
            b.eye = v.walk;
            b.edge = boxEdge(b.box, v.walk);
            if (s.near.length) b.coarse = coarsePiece(b.box, b.error, b.coarse, v.walk);
          }
          const k = s.kerb;
          let stepWidth = width;
          if (k && v.walk && !k.box.isEmpty()) {
            if (k.eye !== v.walk) {
              k.eye = v.walk;
              Object.assign(k, kerbBand(k.box, k.far, k.gone, v.walk));
            }
            stepWidth = k.far ? 0.05 : 0.01;
          }
          const pixel = (s.steps && instead.get(s.steps)) || stepWidth;
          // Both sides of the street depth split must use the same
          // triangles, including the fine pieces of window frames.
          const coarse = v.walk && b ? b.coarse : isFar;
          const bSharp = v.walk && b ? Math.min(coarse || !s.near.length ? 9 : 60, v.walk.focal / Math.max(1, b.edge)) : v.sharpness;
          const fine = (k && v.walk && !k.box.isEmpty() ? !!s.mesh.userData.fine && k.gone : s.mesh.userData.fine * bSharp < 1) || (!!s.lod && (pixel <= s.lod.over || pixel > (s.lod.upTo ?? Infinity)));
          const { off } = s.mesh.userData;
          // Adopted scans keep their own mesh. Their empty near list would
          // otherwise select the second reduction even in the close camera.
          const scan = v.street && s.guest && s.mesh.userData.record;
          const far = !scan && (coarse || !s.near.length) && !!s.far.length;
          for (const m of s.far) m.visible = far && !fine && !off && (!s.guest || s.mesh.visible);
          if (!s.guest) for (const m of s.near) m.visible = !fine && !far && !off;
          else if (far) s.mesh.visible = false;
        }
      }
      if (!v.massesOnly) for (const swarm of flock) choose(swarm, v);
    },
  };
}

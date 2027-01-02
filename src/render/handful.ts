import * as THREE from 'three';
import { bufferOf, strideOf } from './compact';
import { free } from './free';
import { isConstant } from './programs';

type Area = (x: number, z: number, r: number, top?: number) => boolean;
type Many = THREE.InstancedMesh;

/** Stands in for a mesh of many instances and holds only those that can be in view. */
class Handful {
  readonly mesh: Many;
  /** middle and radius of every instance on the plan, and how high it reaches */
  private spots = new Float32Array(0);
  private readonly pairs: Array<[from: Place, to: THREE.InstancedBufferAttribute]> = [];
  stamp = '';

  /** `room`: how many it can hold */
  constructor(all: Many, private readonly room: number) {
    const m = (this.mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), all.material, 0));
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false;
    this.follow(all);
  }

  /** Whether the buffers it has will do for what the mesh shows now. */
  fits(all: Many): boolean {
    const own = this.mesh, now = all.geometry.attributes, had = own.geometry.attributes;
    const same = (a: Each | null, b: Each | null) => !a === !b && (!a || !b || isConstant(a) === isConstant(b) && (!isEach(a) || isConstant(a) || (a.itemSize === b.itemSize && a.normalized === b.normalized && arrayOf(a).constructor === arrayOf(b).constructor)));
    return all.count <= this.room && same(all.instanceMatrix, own.instanceMatrix) && same(all.instanceColor, own.instanceColor)
      && Object.keys(had).length === Object.keys(now).length && Object.entries(now).every(([name, a]) => !!had[name] && isEach(a) === isEach(had[name]) && same(a, had[name]));
  }

  /** The mesh shows other instances or another shape: the same buffers take them up, as new ones many times a second fill the memory. */
  follow(all: Many): void {
    this.stamp = stampOf(all);
    const { geometry } = all, { mesh: m, pairs, room } = this, g = m.geometry;
    g.setIndex(geometry.index);
    g.clearGroups();
    for (const { start, count, materialIndex } of geometry.groups) g.addGroup(start, count, materialIndex);
    g.setDrawRange(geometry.drawRange.start, geometry.drawRange.count);
    pairs.length = 0;
    const twin = (a: Each, had: Each | null | undefined) => {
      // one value for all of them
      if (isConstant(a)) return a as THREE.InstancedBufferAttribute;
      const to = had && had !== a && isEach(had) && !isConstant(had) ? (had as THREE.InstancedBufferAttribute)
        : new THREE.InstancedBufferAttribute(new (arrayOf(a).constructor as new (n: number) => THREE.TypedArray)(room * a.itemSize), a.itemSize, a.normalized);
      pairs.push([placeOf(a), to]);
      return to;
    };
    const first = !this.spots.length;
    for (const [name, a] of Object.entries(geometry.attributes)) g.setAttribute(name, isEach(a) ? twin(a, g.getAttribute(name)) : a);
    m.instanceMatrix = twin(all.instanceMatrix, first ? null : m.instanceMatrix);
    m.instanceColor = all.instanceColor && twin(all.instanceColor, m.instanceColor);
    m.material = all.material;
    m.name = all.name;
    m.userData = all.userData;
    m.renderOrder = all.renderOrder;
    m.layers.mask = all.layers.mask;
    m.castShadow = all.castShadow;
    m.receiveShadow = all.receiveShadow;
    m.onBeforeRender = all.onBeforeRender;
    m.matrixWorld.copy(all.matrixWorld);

    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    g.boundingSphere = geometry.boundingSphere;
    if (this.spots.length !== all.count * 4) this.spots = new Float32Array(all.count * 4);
    const { array, base, stride } = placeOf(all.instanceMatrix);
    for (let i = 0; i < all.count; i++) {
      at.fromArray(array, base + i * stride);
      ball.copy(geometry.boundingSphere!).applyMatrix4(at.premultiply(all.matrixWorld));
      this.spots[i * 4] = ball.center.x;
      this.spots[i * 4 + 1] = ball.center.z;
      this.spots[i * 4 + 2] = ball.radius;
      this.spots[i * 4 + 3] = ball.center.y + ball.radius;
    }
  }

  /** Gives back its own buffers; the shape and the constants belong to others as well. */
  dispose(): void {
    const { mesh: m } = this, g = m.geometry, own = new Set<Each>(this.pairs.map(([, to]) => to));
    g.setIndex(null);
    for (const [name, a] of Object.entries(g.attributes)) if (!own.has(a)) g.deleteAttribute(name);
    g.dispose();
    if (m.instanceColor && !own.has(m.instanceColor)) m.instanceColor = null;
    m.dispose();
    free(this.spots);
    this.spots = new Float32Array(0);
    for (const [, to] of this.pairs) free(to.array);
    this.pairs.length = 0;
  }

  take(area: Area): Many {
    const { spots, pairs, mesh } = this;
    let n = 0;
    for (let i = 0; i < spots.length / 4; i++) {
      if (!area(spots[i * 4], spots[i * 4 + 1], spots[i * 4 + 2], spots[i * 4 + 3])) continue;
      for (const [{ array: from, base, stride }, { array: to, itemSize: s }] of pairs) for (let k = 0; k < s; k++) to[n * s + k] = from[base + i * stride + k];
      n++;
    }
    mesh.count = n;
    mesh.boundingSphere = null;
    if (n)
      for (const [, to] of pairs) {
        to.clearUpdateRanges();
        to.addUpdateRange(0, n * to.itemSize);
        to.needsUpdate = true;
      }
    return mesh;
  }
}

type Each = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
/** several meshes may have their instances in one buffer, see `Swarm.bundle` */
const isEach = (a: Each): boolean => !!(a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute || bufferOf(a) instanceof THREE.InstancedInterleavedBuffer;
interface Place { array: THREE.TypedArray; base: number; stride: number }
const placeOf = (a: Each): Place => ({ array: bufferOf(a).array, base: (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute ? (a as THREE.InterleavedBufferAttribute).offset : 0, stride: strideOf(bufferOf(a)) });
const arrayOf = (a: Each): THREE.TypedArray => bufferOf(a).array;
const at = new THREE.Matrix4(), ball = new THREE.Sphere();
const stampOf = (m: Many) => `${m.count} ${bufferOf(m.instanceMatrix).version} ${m.instanceColor && bufferOf(m.instanceColor).version} ${m.geometry.id}`;

const hands = new Map<Many, { h: Handful; last: number }>();

/** Disposes cached walking instance subsets not used for `maxAgeMs` ms. */
export function sweepHandfuls(maxAgeMs = 30_000): void {
  const cutoff = performance.now() - maxAgeMs;
  for (const [mesh, entry] of hands) {
    if (entry.last >= cutoff) continue;
    entry.h.dispose();
    hands.delete(mesh);
  }
}

/** Disposes every cached walking instance subset (e.g. when returning to the map). */
export function dropHandfuls(): void {
  for (const entry of hands.values()) entry.h.dispose();
  hands.clear();
}

/** Those of the instances whose circle on the plan lies in `area`; the mesh itself where it is not worth it, null if none. */
export function handful(all: Many, area: Area): Many | null {
  const g = all.geometry;
  if (all.morphTexture || all.count < 8 || Object.values(g.attributes).some((a) => !isEach(a) && (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute)) return all;
  if (all.instanceMatrix.array.length < all.count * 16) return all;
  let entry = hands.get(all);
  if (!entry || !entry.h.fits(all)) {
    entry?.h.dispose();
    const prev = entry?.h;
    hands.set(all, (entry = { h: new Handful(all, prev ? Math.max(all.count, Math.ceil(all.count * 1.5)) : all.count), last: performance.now() }));
  } else {
    entry.last = performance.now();
    if (entry.h.stamp !== stampOf(all)) entry.h.follow(all);
  }
  const some = entry.h.take(area);
  return some.count ? some : null;
}

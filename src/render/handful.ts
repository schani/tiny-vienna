import * as THREE from 'three';
import { bufferOf, strideOf } from './compact';
import { isConstant } from './programs';

type Area = (x: number, z: number, r: number) => boolean;
type Many = THREE.InstancedMesh;

/** Stands in for a mesh of many instances and holds only those that can be in view. */
class Handful {
  readonly mesh: Many;
  /** middle and radius of every instance on the plan */
  private readonly spots: Float32Array;
  private readonly pairs: Array<[from: Place, to: THREE.InstancedBufferAttribute]> = [];
  readonly stamp: string;

  constructor(all: Many) {
    this.stamp = stampOf(all);
    const { geometry } = all;
    const g = new THREE.BufferGeometry();
    g.setIndex(geometry.index);
    for (const { start, count, materialIndex } of geometry.groups) g.addGroup(start, count, materialIndex);
    g.setDrawRange(geometry.drawRange.start, geometry.drawRange.count);
    const twin = (a: Each) => {
      // one value for all of them
      if (isConstant(a)) return a as THREE.InstancedBufferAttribute;
      const to = new THREE.InstancedBufferAttribute(new (a.array.constructor as new (n: number) => THREE.TypedArray)(all.count * a.itemSize), a.itemSize, a.normalized);
      this.pairs.push([placeOf(a), to]);
      return to;
    };
    for (const [name, a] of Object.entries(geometry.attributes)) g.setAttribute(name, isEach(a) ? twin(a) : a);
    const m = (this.mesh = new THREE.InstancedMesh(g, all.material, 0));
    m.instanceMatrix = twin(all.instanceMatrix);
    if (all.instanceColor) m.instanceColor = twin(all.instanceColor);
    m.name = all.name;
    m.userData = all.userData;
    m.renderOrder = all.renderOrder;
    m.layers.mask = all.layers.mask;
    m.castShadow = all.castShadow;
    m.receiveShadow = all.receiveShadow;
    m.onBeforeRender = all.onBeforeRender;
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false;
    m.matrixWorld.copy(all.matrixWorld);

    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    g.boundingSphere = geometry.boundingSphere;
    this.spots = new Float32Array(all.count * 3);
    const at = new THREE.Matrix4(), ball = new THREE.Sphere(), { array, base, stride } = placeOf(all.instanceMatrix);
    for (let i = 0; i < all.count; i++) {
      at.fromArray(array, base + i * stride);
      ball.copy(geometry.boundingSphere!).applyMatrix4(at.premultiply(all.matrixWorld));
      this.spots.set([ball.center.x, ball.center.z, ball.radius], i * 3);
    }
  }

  take(area: Area): Many {
    const { spots, pairs, mesh } = this;
    let n = 0;
    for (let i = 0; i < spots.length / 3; i++) {
      if (!area(spots[i * 3], spots[i * 3 + 1], spots[i * 3 + 2])) continue;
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
const stampOf = (m: Many) => `${m.count} ${bufferOf(m.instanceMatrix).version} ${m.instanceColor && bufferOf(m.instanceColor).version} ${m.geometry.id}`;

const hands = new WeakMap<Many, Handful>();

/** Those of the instances whose circle on the plan lies in `area`; the mesh itself where it is not worth it, null if none. */
export function handful(all: Many, area: Area): Many | null {
  const g = all.geometry;
  if (all.morphTexture || all.count < 8 || Object.values(g.attributes).some((a) => !isEach(a) && (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute)) return all;
  if (all.instanceMatrix.array.length < all.count * 16) return all;
  let h = hands.get(all);
  if (!h || h.stamp !== stampOf(all)) hands.set(all, (h = new Handful(all)));
  const some = h.take(area);
  return some.count ? some : null;
}

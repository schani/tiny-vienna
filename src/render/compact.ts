import * as THREE from 'three';
import { free } from './free';
import { shortNormals } from './weld';

/** The corners of the city fill gigabytes as plain floats, too much for a phone: they are stored smaller, and the page lets go of what only the graphics card needs. */

type Attribute = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
type Buffer = THREE.BufferAttribute | THREE.InterleavedBuffer;

export const bufferOf = (a: Attribute): Buffer => ((a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute ? (a as THREE.InterleavedBufferAttribute).data : (a as THREE.BufferAttribute));
/** numbers per corner */
export const strideOf = (b: Buffer): number => ((b as THREE.InterleavedBuffer).isInterleavedBuffer ? (b as THREE.InterleavedBuffer).stride : (b as THREE.BufferAttribute).itemSize);

const isFloats = (a: Attribute | undefined, size: number): a is THREE.BufferAttribute =>
  !!a && (a as THREE.BufferAttribute).array instanceof Float32Array && a.itemSize === size && !(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute && !(a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute;

/** how many shapes use an array */
const uses = new Map<THREE.TypedArray, number>();
export function countUses(root: THREE.Object3D): void {
  uses.clear();
  const seen = new Set<THREE.BufferGeometry>();
  root.traverse((o) => {
    const g = (o as THREE.Mesh).geometry;
    if (!g) return;
    // several meshes of one shape: nobody may take its arrays away
    if (seen.has(g)) return void Object.values(g.attributes).forEach((a) => uses.set(bufferOf(a).array, Infinity));
    seen.add(g);
    for (const { array } of new Set(Object.values(g.attributes).map(bufferOf))) uses.set(array, (uses.get(array) ?? 0) + 1);
  });
}
/** A smaller array stands in for this one in one shape. */
function replace(array: THREE.TypedArray): void {
  const left = (uses.get(array) ?? Infinity) - 1;
  if (left) uses.set(array, left);
  else free(array);
}

/** An array to send to a worker: itself, or a copy while other shapes still need it. */
export function handOver(array: THREE.TypedArray): THREE.TypedArray {
  const left = (uses.get(array) ?? Infinity) - 1;
  if (!left && array.byteLength === array.buffer.byteLength) return array;
  uses.set(array, left);
  return array.slice();
}

const smaller = new WeakMap<Attribute, THREE.BufferAttribute>();
const uploaded = new WeakSet<Buffer>();
const noted = <T extends Buffer>(b: T): T => {
  b.onUpload(() => uploaded.add(b));
  return b;
};

/** Normals take four bytes a corner instead of twelve, colour and building eight instead of sixteen. */
export function compact(g: THREE.BufferGeometry): void {
  const normal = g.getAttribute('normal');
  if (isFloats(normal, 3)) {
    let small = smaller.get(normal);
    if (!small) {
      const to = shortNormals(normal.array as Float32Array);
      smaller.set(normal, (small = noted(new THREE.BufferAttribute(to, 4, true))));
    }
    g.setAttribute('normal', small);
    replace(normal.array);
  }
  const color = g.getAttribute('color'), building = g.getAttribute('aBld');
  // also short numbers, which need places divisible by four
  const short = (a: Attribute | undefined, size: number) => (a as THREE.BufferAttribute)?.array instanceof Uint16Array && a!.itemSize === size && bufferOf(a!) === a;
  if (short(color, 3)) {
    const from = (color as THREE.BufferAttribute).array, ids = short(building, 1) ? (building as THREE.BufferAttribute).array : null, n = color.count;
    const to = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) to[i * 4 + k] = from[i * 3 + k];
      if (ids) to[i * 4 + 3] = ids[i];
    }
    const both = noted(new THREE.InterleavedBuffer(to, 4));
    g.setAttribute('color', new THREE.InterleavedBufferAttribute(both, 3, 0, true));
    if (ids) g.setAttribute('aBld', new THREE.InterleavedBufferAttribute(both, 1, 3));
    replace(from);
    if (ids) replace(ids);
  } else if (isFloats(color, 3)) {
    const hasIds = isFloats(building, 1);
    const from = color.array, ids = hasIds ? building.array : null, n = color.count;
    const to = new Uint16Array(n * 4);
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
      const [r, g, b] = [from[j], from[j + 1], from[j + 2]];
      if (r < 0 || g < 0 || b < 0 || r > 1 || g > 1 || b > 1) return;
      to[k] = r * 65535 + 0.5;
      to[k + 1] = g * 65535 + 0.5;
      to[k + 2] = b * 65535 + 0.5;
      if (ids) to[k + 3] = ids[i];
    }
    const both = noted(new THREE.InterleavedBuffer(to, 4));
    g.setAttribute('color', new THREE.InterleavedBufferAttribute(both, 3, 0, true));
    if (ids) g.setAttribute('aBld', new THREE.InterleavedBufferAttribute(both, 1, 3));
    replace(from);
    if (ids) replace(ids);
  }
  for (const a of Object.values(g.attributes)) if (isFloats(a, a.itemSize)) noted(a);
}

/** The page no longer reads these corners; they go as soon as the graphics card has them. */
export function release(a: Attribute): void {
  const b = bufferOf(a);
  if (!b.array) return;
  const drop = () => {
    uploaded.add(b);
    free(b.array);
    (b as { array: THREE.TypedArray | null }).array = null;
  };
  if (uploaded.has(b)) drop();
  else b.onUpload(drop);
}

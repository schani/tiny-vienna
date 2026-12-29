import * as THREE from 'three';

/**
 * The same shape with each corner kept once: the graphics card then works it out once for all triangles that meet in it, not once for each.
 * Only corners that agree in every bit of every attribute are joined, so nothing looks different and sharp edges stay sharp.
 */
export function joined(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const { position } = g.attributes, list = Object.entries(g.attributes);
  if (g.index || !position || Object.keys(g.morphAttributes).length || g.groups.length > 1 || list.some(([, a]) => !(a instanceof THREE.BufferAttribute) || a.count !== position.count || (a.array.BYTES_PER_ELEMENT * a.itemSize) % 4)) return g;
  const n = position.count, words = list.map(([, a]) => ({ w: (a.array.BYTES_PER_ELEMENT * a.itemSize) / 4, v: new Uint32Array(a.array.buffer, a.array.byteOffset, (n * a.itemSize * a.array.BYTES_PER_ELEMENT) / 4) }));
  let size = 16;
  while (size < n * 2) size *= 2;
  const slots = new Int32Array(size).fill(-1), index = new Uint32Array(n), first = new Uint32Array(n);
  let kept = 0;
  const same = (i: number, j: number) => words.every(({ w, v }) => { for (let k = 0; k < w; k++) if (v[i * w + k] !== v[j * w + k]) return false; return true; });
  for (let i = 0; i < n; i++) {
    let h = 2166136261;
    for (const { w, v } of words) for (let k = 0; k < w; k++) h = Math.imul(h ^ v[i * w + k], 16777619) ^ (h >>> 15);
    let s = (h ^ (h >>> 13)) & (size - 1);
    while (slots[s] >= 0 && !same(first[slots[s]], i)) s = (s + 1) & (size - 1);
    if (slots[s] < 0) { slots[s] = kept; first[kept++] = i; }
    index[i] = slots[s];
  }
  if (kept > n * 0.9) return g;
  const out = new THREE.BufferGeometry();
  for (const [name, a] of list) {
    const from = a.array, to = new (from.constructor as Float32ArrayConstructor)(kept * a.itemSize);
    for (let i = 0; i < kept; i++) for (let k = 0; k < a.itemSize; k++) to[i * a.itemSize + k] = from[first[i] * a.itemSize + k];
    out.setAttribute(name, new THREE.BufferAttribute(to, a.itemSize, a.normalized));
  }
  out.setIndex(new THREE.BufferAttribute(kept > 65535 ? index : Uint16Array.from(index), 1));
  out.boundingSphere = g.boundingSphere;
  out.boundingBox = g.boundingBox;
  out.userData = g.userData;
  return out;
}
